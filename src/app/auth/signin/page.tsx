'use client'

import { useState, useEffect, Suspense } from 'react'
import { signIn, getSession, getProviders } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useLanguageStore } from '@/store/useLanguageStore'
import { getDictionary } from '@/dictionaries'
import { BrandMark } from '@/components/brand/BrandMark'
import { setRoleCookie } from '@/lib/roleGate'

const dictionaries = {
  ar: {
    signIn: 'تسجيل الدخول',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    signInBtn: 'دخول',
    or: 'أو',
    googleSignIn: 'تسجيل الدخول بـ Google',
    noAccount: 'لا تملك حساب؟',
    signUp: 'إنشاء حساب',
    forgotPassword: 'نسيت كلمة المرور؟',
    rememberMe: 'تذكّرني',
    error: 'حدث خطأ، يرجى المحاولة مرة أخرى',
    errorMismatch: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
    errorGoogle:
      'تعذّر تسجيل الدخول عبر Google. تحقّق من إعدادات Google (Redirect URI + Test users)، أو جرّب البريد وكلمة المرور',
    loading: 'جاري الدخول...',
  },
  fr: {
    signIn: 'Connexion',
    email: 'Email',
    password: 'Mot de passe',
    signInBtn: 'Se connecter',
    or: 'Ou',
    googleSignIn: 'Se connecter avec Google',
    noAccount: 'Pas de compte ?',
    signUp: 'S\'inscrire',
    forgotPassword: 'Mot de passe oublié ?',
    rememberMe: 'Se souvenir de moi',
    error: 'Une erreur est survenue, veuillez réessayer',
    errorMismatch: 'E-mail ou mot de passe incorrect',
    errorGoogle:
      'Connexion Google impossible — vérifiez la config Google (URI de redirection + utilisateurs de test), ou utilisez l\'e-mail + mot de passe',
    loading: 'Connexion...',
  },
  en: {
    signIn: 'Sign In',
    email: 'Email',
    password: 'Password',
    signInBtn: 'Sign In',
    or: 'Or',
    googleSignIn: 'Sign in with Google',
    noAccount: 'Don\'t have an account?',
    signUp: 'Sign Up',
    forgotPassword: 'Forgot password?',
    rememberMe: 'Remember me',
    error: 'An error occurred, please try again',
    errorMismatch: 'Incorrect email or password',
    errorGoogle:
      'Google sign-in failed — check the Google settings (redirect URI + test users), or use email + password',
    loading: 'Signing in...',
  },
}

// NextAuth error codes that mean "configuration problem", shown with help text.
const CONFIG_ERRORS = new Set(['OAuthSignin', 'OAuthCallback', 'OAuthCreateAccount', 'Configuration', 'AccessDenied', 'OAuthAccountNotLinked'])

function errorMessageFor(code: string | null, dict: (typeof dictionaries)[keyof typeof dictionaries]): string | null {
  if (!code) return null
  if (CONFIG_ERRORS.has(code)) return dict.errorGoogle
  if (code === 'CredentialsSignin') return dict.errorMismatch
  return dict.error
}

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInForm />
    </Suspense>
  )
}

function SignInForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { language } = useLanguageStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage = mounted ? language : 'ar'
  const dict = dictionaries[currentLanguage as keyof typeof dictionaries] || dictionaries.en
  const isRTL = currentLanguage === 'ar'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  // Only show the Google button when the provider is actually configured
  // on the server — otherwise it just bounces to the error page.
  const [googleEnabled, setGoogleEnabled] = useState(false)
  const callbackUrl = searchParams.get('callbackUrl') || '/'

  useEffect(() => {
    getProviders().then((providers) => {
      setGoogleEnabled(!!providers?.google)
    }).catch(() => setGoogleEnabled(false))

    // Google sign-in returns here with ?error=... on failure — show it.
    const code = searchParams.get('error')
    const msg = errorMessageFor(code, dict)
    if (msg) setError(msg)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // If already signed in, send each role to its own home instead of
  // bouncing everyone to the shop (Google return lands here too).
  useEffect(() => {
    getSession().then((session) => {
      const signedInRole = (session?.user as { role?: string } | undefined)?.role
      if (!session?.user) return
      if (signedInRole === 'ADMIN') {
        setRoleCookie('admin')
        router.replace('/admin')
      } else if (signedInRole === 'SELLER') {
        setRoleCookie('seller')
        router.replace('/seller')
      } else {
        setRoleCookie('customer')
        router.replace(callbackUrl)
      }
    }).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError(dict.errorMismatch)
      } else {
        setRoleCookie('customer')
        router.push(callbackUrl)
        router.refresh()
      }
    } catch {
      setError(dict.error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignIn = () => {
    setError('')
    setGoogleLoading(true)
    signIn('google', { callbackUrl })
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-neutral-950 px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(198,242,60,0.13)_0%,transparent_55%)]"
      />
      <div className="relative w-full max-w-md animate-fade-up">
        <div className="text-center mb-8">
          <Link href="/intro" className="inline-flex items-center gap-2.5 text-2xl font-display font-bold text-white">
            <BrandMark className="h-10 w-10" />
            {isRTL ? 'البسني' : 'Elbasni'}
          </Link>
          <h1 className={`mt-6 text-3xl font-display font-bold text-white ${isRTL ? 'font-arabic' : ''}`}>
            {dict.signIn}
          </h1>
          <p className={`mt-2 text-neutral-400 ${isRTL ? 'font-arabic' : ''}`}>
            {dict.noAccount}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 card-base">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm font-arabic" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className={`block text-sm font-medium text-neutral-700 mb-2 ${isRTL ? 'font-arabic' : ''}`}>
                {dict.email}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full px-4 py-3 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-shadow"
                placeholder={dict.email}
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="password" className={`block text-sm font-medium text-neutral-700 mb-2 ${isRTL ? 'font-arabic' : ''}`}>
                {dict.password}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full px-4 py-3 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-shadow"
                placeholder={dict.password}
                disabled={isLoading}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-primary-600 border-neutral-300 rounded focus:ring-primary-500" />
                <span className={`text-sm text-neutral-600 ${isRTL ? 'font-arabic' : ''}`}>{dict.rememberMe}</span>
              </label>
              <Link
                href="/auth/forgot-password"
                className={`text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline ${isRTL ? 'font-arabic' : ''}`}
              >
                {dict.forgotPassword}
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-6 bg-primary-600 text-white rounded-xl font-semibold text-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? dict.loading : dict.signInBtn}
            </button>
          </form>

          {googleEnabled && (
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className={`px-4 bg-white text-neutral-500 ${isRTL ? 'font-arabic' : ''}`}>{dict.or}</span>
              </div>
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading || googleLoading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-neutral-300 rounded-xl text-neutral-700 hover:bg-neutral-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className={isRTL ? 'font-arabic' : ''}>{googleLoading ? dict.loading : dict.googleSignIn}</span>
              </button>
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  )
}