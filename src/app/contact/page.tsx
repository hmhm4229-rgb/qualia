'use client';

import { useState, FormEvent } from 'react';
import Footer from '@/components/Footer';

type FormState = {
  name: string;
  email: string;
  message: string;
};

type FieldErrors = {
  name?: string;
  email?: string;
  message?: string;
};

export default function ContactPage() {
  const [formData, setFormData] = useState<FormState>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const validateField = (field: keyof FormState, value: string): string | undefined => {
    switch (field) {
      case 'name':
        if (!value.trim()) return '蜷榊燕繧貞・蜉帙＠縺ｦ縺上□縺輔＞';
        if (value.length > 80) return '蜷榊燕縺ｯ80譁・ｭ嶺ｻ･蜀・〒蜈･蜉帙＠縺ｦ縺上□縺輔＞';
        return undefined;
      case 'email':
        if (!value.trim()) return '繝｡繝ｼ繝ｫ繧｢繝峨Ξ繧ｹ繧貞・蜉帙＠縺ｦ縺上□縺輔＞';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return '譛牙柑縺ｪ繝｡繝ｼ繝ｫ繧｢繝峨Ξ繧ｹ繧貞・蜉帙＠縺ｦ縺上□縺輔＞';
        return undefined;
      case 'message':
        if (!value.trim()) return '繝｡繝・そ繝ｼ繧ｸ繧貞・蜉帙＠縺ｦ縺上□縺輔＞';
        if (value.length < 10) return '繝｡繝・そ繝ｼ繧ｸ縺ｯ10譁・ｭ嶺ｻ･荳翫〒蜈･蜉帙＠縺ｦ縺上□縺輔＞';
        if (value.length > 2000) return '繝｡繝・そ繝ｼ繧ｸ縺ｯ2000譁・ｭ嶺ｻ･蜀・〒蜈･蜉帙＠縺ｦ縺上□縺輔＞';
        return undefined;
      default:
        return undefined;
    }
  };

  const handleBlur = (field: keyof FormState) => {
    const error = validateField(field, formData[field]);
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitStatus('idle');
    setErrorMessage('');

    // Validate all fields
    const newErrors: FieldErrors = {
      name: validateField('name', formData.name),
      email: validateField('email', formData.email),
      message: validateField('message', formData.message),
    };

    setErrors(newErrors);

    // Check if there are any errors
    if (Object.values(newErrors).some((error) => error !== undefined)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('騾∽ｿ｡蝗樊焚縺御ｸ企剞縺ｫ驕斐＠縺ｾ縺励◆縲ゅ＠縺ｰ繧峨￥譎る俣繧偵♀縺・※縺九ｉ蜀榊ｺｦ縺願ｩｦ縺励￥縺縺輔＞縲・);
        } else if (response.status === 503) {
          throw new Error('繝｡繝ｼ繝ｫ騾∽ｿ｡繧ｵ繝ｼ繝薙せ縺悟茜逕ｨ縺ｧ縺阪∪縺帙ｓ縲ゅ＠縺ｰ繧峨￥譎る俣繧偵♀縺・※縺九ｉ蜀榊ｺｦ縺願ｩｦ縺励￥縺縺輔＞縲・);
        } else {
          throw new Error(data.error || '騾∽ｿ｡縺ｫ螟ｱ謨励＠縺ｾ縺励◆縲ゅｂ縺・ｸ蠎ｦ縺願ｩｦ縺励￥縺縺輔＞縲・);
        }
      }

      setSubmitStatus('success');
      setFormData({ name: '', email: '', message: '' });
      setErrors({});
    } catch (error) {
      setSubmitStatus('error');
      setErrorMessage(error instanceof Error ? error.message : '騾∽ｿ｡縺ｫ螟ｱ謨励＠縺ｾ縺励◆');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">
          縺雁撫縺・粋繧上○
        </h1>

        <p className="mb-8 text-gray-700 dark:text-gray-300">
          縺碑ｳｪ蝠上ｄ縺碑ｦ∵悍縺後＃縺悶＞縺ｾ縺励◆繧峨∽ｸ玖ｨ倥ヵ繧ｩ繝ｼ繝繧医ｊ縺頑ｰ苓ｻｽ縺ｫ縺雁撫縺・粋繧上○縺上□縺輔＞縲・          騾壼ｸｸ縲・縲・蝟ｶ讌ｭ譌･莉･蜀・↓縺碑ｿ比ｿ｡縺・◆縺励∪縺吶・        </p>

        {submitStatus === 'success' && (
          <div
            role="alert"
            className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
          >
            <p className="text-green-800 dark:text-green-200 font-semibold">
              騾∽ｿ｡縺励∪縺励◆
            </p>
            <p className="text-green-700 dark:text-green-300 text-sm mt-1">
              縺雁撫縺・粋繧上○縺ゅｊ縺後→縺・＃縺悶＞縺ｾ縺吶ら｢ｺ隱阪Γ繝ｼ繝ｫ繧帝∽ｿ｡縺・◆縺励∪縺励◆縲・            </p>
          </div>
        )}

        {submitStatus === 'error' && (
          <div
            role="alert"
            className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
          >
            <p className="text-red-800 dark:text-red-200 font-semibold">
              繧ｨ繝ｩ繝ｼ縺檎匱逕溘＠縺ｾ縺励◆
            </p>
            <p className="text-red-700 dark:text-red-300 text-sm mt-1">
              {errorMessage}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100"
            >
              縺雁錐蜑・<span className="text-red-500" aria-label="蠢・・>*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              onBlur={() => handleBlur('name')}
              aria-invalid={errors.name ? 'true' : 'false'}
              aria-describedby={errors.name ? 'name-error' : undefined}
              disabled={isSubmitting}
              className={`w-full px-4 py-3 rounded-lg border ${
                errors.name
                  ? 'border-red-500 dark:border-red-500'
                  : 'border-gray-300 dark:border-gray-700'
              } bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed`}
              maxLength={80}
              required
            />
            {errors.name && (
              <p id="name-error" className="mt-2 text-sm text-red-600 dark:text-red-400">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100"
            >
              繝｡繝ｼ繝ｫ繧｢繝峨Ξ繧ｹ <span className="text-red-500" aria-label="蠢・・>*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              onBlur={() => handleBlur('email')}
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'email-error' : undefined}
              disabled={isSubmitting}
              className={`w-full px-4 py-3 rounded-lg border ${
                errors.email
                  ? 'border-red-500 dark:border-red-500'
                  : 'border-gray-300 dark:border-gray-700'
              } bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed`}
              required
            />
            {errors.email && (
              <p id="email-error" className="mt-2 text-sm text-red-600 dark:text-red-400">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="message"
              className="block text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100"
            >
              縺雁撫縺・粋繧上○蜀・ｮｹ <span className="text-red-500" aria-label="蠢・・>*</span>
            </label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              onBlur={() => handleBlur('message')}
              aria-invalid={errors.message ? 'true' : 'false'}
              aria-describedby={errors.message ? 'message-error' : 'message-hint'}
              disabled={isSubmitting}
              rows={8}
              className={`w-full px-4 py-3 rounded-lg border ${
                errors.message
                  ? 'border-red-500 dark:border-red-500'
                  : 'border-gray-300 dark:border-gray-700'
              } bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed resize-y`}
              maxLength={2000}
              required
            />
            <div className="mt-2 flex justify-between items-start">
              <div className="flex-1">
                {errors.message ? (
                  <p id="message-error" className="text-sm text-red-600 dark:text-red-400">
                    {errors.message}
                  </p>
                ) : (
                  <p id="message-hint" className="text-sm text-gray-600 dark:text-gray-400">
                    10譁・ｭ嶺ｻ･荳・000譁・ｭ嶺ｻ･蜀・〒蜈･蜉帙＠縺ｦ縺上□縺輔＞
                  </p>
                )}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-500 ml-4">
                {formData.message.length} / 2000
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-6 bg-primary hover:bg-primary/90 disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed"
          >
            {isSubmitting ? '騾∽ｿ｡荳ｭ...' : '騾∽ｿ｡縺吶ｋ'}
          </button>

          <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
            騾∽ｿ｡縺・◆縺縺・◆蜀・ｮｹ縺ｯ縲√・繝ｩ繧､繝舌す繝ｼ繝昴Μ繧ｷ繝ｼ縺ｫ蝓ｺ縺･縺埼←蛻・↓邂｡逅・＞縺溘＠縺ｾ縺吶・          </p>
        </form>

        <Footer />
      </div>
    </div>
  );
}


