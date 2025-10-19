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
        if (!value.trim()) return '名前を�E力してください';
        if (value.length > 80) return '名前は80斁E��以冁E��入力してください';
        return undefined;
      case 'email':
        if (!value.trim()) return 'メールアドレスを�E力してください';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return '有効なメールアドレスを�E力してください';
        return undefined;
      case 'message':
        if (!value.trim()) return 'メチE��ージを�E力してください';
        if (value.length < 10) return 'メチE��ージは10斁E��以上で入力してください';
        if (value.length > 2000) return 'メチE��ージは2000斁E��以冁E��入力してください';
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
          throw new Error('送信回数が上限に達しました。しばらく時間をおぁE��から再度お試しください、E);
        } else if (response.status === 503) {
          throw new Error('メール送信サービスが利用できません。しばらく時間をおぁE��から再度お試しください、E);
        } else {
          throw new Error(data.error || '送信に失敗しました。もぁE��度お試しください、E);
        }
      }

      setSubmitStatus('success');
      setFormData({ name: '', email: '', message: '' });
      setErrors({});
    } catch (error) {
      setSubmitStatus('error');
      setErrorMessage(error instanceof Error ? error.message : '送信に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-foreground">
          お問ぁE��わせ
        </h1>

        <p className="mb-8 text-foreground">
          ご質問やご要望がございましたら、下記フォームよりお気軽にお問ぁE��わせください、E          通常、E、E営業日以冁E��ご返信ぁE��します、E        </p>

        {submitStatus === 'success' && (
          <div
            role="alert"
            className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
          >
            <p className="text-green-800 dark:text-green-200 font-semibold">
              送信しました
            </p>
            <p className="text-green-700 dark:text-green-300 text-sm mt-1">
              お問ぁE��わせありがとぁE��ざいます。確認メールを送信ぁE��しました、E            </p>
          </div>
        )}

        {submitStatus === 'error' && (
          <div
            role="alert"
            className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
          >
            <p className="text-red-800 dark:text-red-200 font-semibold">
              エラーが発生しました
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
              className="block text-sm font-semibold mb-2 text-foreground"
            >
              お名剁E<span className="text-red-500" aria-label="忁E��E>*</span>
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
                  : 'border'
              } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed`}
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
              className="block text-sm font-semibold mb-2 text-foreground"
            >
              メールアドレス <span className="text-red-500" aria-label="忁E��E>*</span>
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
                  : 'border'
              } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed`}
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
              className="block text-sm font-semibold mb-2 text-foreground"
            >
              お問ぁE��わせ冁E�� <span className="text-red-500" aria-label="忁E��E>*</span>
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
                  : 'border'
              } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed resize-y`}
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
                  <p id="message-hint" className="text-sm text-muted-foreground">
                    10斁E��以丁E000斁E��以冁E��入力してください
                  </p>
                )}
              </div>
              <p className="text-sm text-muted-foreground ml-4">
                {formData.message.length} / 2000
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-6 bg-primary hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground text-primary-foreground font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed"
          >
            {isSubmitting ? '送信中...' : '送信する'}
          </button>

          <p className="text-sm text-muted-foreground text-center">
            送信ぁE��だぁE��冁E��は、�Eライバシーポリシーに基づき適刁E��管琁E��たします、E          </p>
        </form>

        <Footer />
      </div>
    </div>
  );
}


