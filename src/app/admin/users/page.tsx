'use client';
import { useEffect, useState } from 'react';

type Row = { id:string; email:string; name?:string; role:'user'|'admin'; createdAt:string };

export default function AdminUsersPage(){
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState<string>('');

  async function load(){
    const j = await fetch('/api/admin/users').then(r=>r.json()).catch(()=>({items:[]}));
    setRows(j.items||[]);
  }

  useEffect(()=>{ load(); },[]);

  async function setRole(id:string, role:'user'|'admin'){
    setBusy(id);
    const r = await fetch('/api/admin/users',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ id, role })
    });
    setBusy('');
    if (!r.ok) { alert('更新に失敗'); return; }
    load();
  }

  return (
    <main className="mx-auto max-w-screen-lg p-6 space-y-4" data-page="admin-users">
      <h1 className="text-lg font-semibold">Users & Roles</h1>
      <div className="rounded border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-muted-foreground">
            <tr>
              <th className="p-2 text-left">作成</th>
              <th className="p-2 text-left">メール</th>
              <th className="p-2 text-left">名前</th>
              <th className="p-2 text-left">ロール</th>
              <th className="p-2 text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r=>(
              <tr key={r.id} className="border-t">
                <td className="p-2">{new Date(r.createdAt).toLocaleString('ja-JP')}</td>
                <td className="p-2">{r.email}</td>
                <td className="p-2">{r.name || '-'}</td>
                <td className="p-2">{r.role}</td>
                <td className="p-2 text-right">
                  <select
                    className="rounded border px-2 py-1"
                    value={r.role}
                    disabled={busy===r.id}
                    onChange={e=>setRole(r.id, e.target.value as 'user'|'admin')}
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
              </tr>
            ))}
            {rows.length===0 && <tr><td className="p-2 text-sm text-muted-foreground" colSpan={5}>ユーザーなし</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">※ 自分を user に変更する操作は保護されています。</p>
    </main>
  );
}
