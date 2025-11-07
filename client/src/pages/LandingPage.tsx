import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header with Logo */}
      <header className="pt-12 pb-6">
        <div className="container mx-auto px-4 text-center">
          {/* Logo */}
          <div className="inline-block mb-6">
            <div className="relative">
              <img 
                src="/logo.jpg" 
                alt="PolitIQs Logo" 
                className="h-24 w-auto mx-auto rounded-lg border-2 border-purple-600 shadow-lg shadow-purple-500/50"
              />
            </div>
          </div>

          {/* Main Title */}
          <h1 className="text-6xl md:text-7xl font-bold mb-4">
            <span className="text-[#F4C430]">Polit</span>
            <span className="text-white">IQs</span>
            <span className="text-[#F4C430]">-GPT</span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-gray-300 mb-8">
            منصة ذكية للبيانات والتحليل السياسي باستخدام الذكاء الاصطناعي
          </p>

          {/* Auth Buttons (if not authenticated) */}
          {!isAuthenticated && (
            <div className="flex gap-4 justify-center mb-12">
              <Link
                to="/login"
                className="px-8 py-3 bg-purple-700 hover:bg-purple-600 rounded-lg font-semibold transition"
              >
                تسجيل الدخول
              </Link>
              <Link
                to="/register"
                className="px-8 py-3 bg-[#F4C430] text-black hover:bg-[#e6b82a] rounded-lg font-semibold transition"
              >
                إنشاء حساب
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Main Navigation Tabs */}
      <section className="container mx-auto px-4 mb-12">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Tab 1: Political Data */}
            <Link
              to="/indicators"
              className="group relative overflow-hidden rounded-2xl border-2 border-[#F4C430] bg-[#F4C430] hover:bg-[#e6b82a] transition-all duration-300 p-8 text-center"
            >
              <div className="text-5xl mb-4">📊</div>
              <h3 className="text-2xl font-bold text-black mb-2">
                البيانات السياسية
              </h3>
              <p className="text-black/80">
                الوصول إلى قاعدة بيانات شاملة للمؤشرات السياسية
              </p>
            </Link>

            {/* Tab 2: Political Analysis */}
            <Link
              to="/political-analysis"
              className="group relative overflow-hidden rounded-2xl border-2 border-purple-600 bg-[#4A148C] hover:bg-[#6A1B9A] transition-all duration-300 p-8 text-center"
            >
              <div className="text-5xl mb-4">🧠</div>
              <h3 className="text-2xl font-bold text-white mb-2">
                التحليل السياسي
              </h3>
              <p className="text-white/80">
                تحليل متقدم للأحداث السياسية بالذكاء الاصطناعي
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="container mx-auto px-4 pb-16">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
          {/* Card 1: Event Analysis */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
            <div className="flex items-start gap-4 mb-6">
              <div className="text-5xl">🧠</div>
              <div>
                <h3 className="text-2xl font-bold text-pink-400 mb-2">
                  تحليل الحدث
                </h3>
                <p className="text-gray-300">
                  تحليل متقدم للأحداث (نص مباشر أو كلمات مفتاحية)
                </p>
              </div>
            </div>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-gray-200">
                <span className="text-green-400">✓</span>
                تحليل شامل للأحداث
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <span className="text-green-400">✓</span>
                استخراج الكيانات والسلوكيات
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <span className="text-green-400">✓</span>
                تحديد العوامل الأولية
              </li>
            </ul>
            <Link
              to="/event-analysis"
              className="mt-6 inline-block w-full text-center px-6 py-3 bg-pink-600 hover:bg-pink-500 rounded-lg font-semibold transition"
            >
              ابدأ التحليل
            </Link>
          </div>

          {/* Card 2: Events Repository */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
            <div className="flex items-start gap-4 mb-6">
              <div className="text-5xl">📅</div>
              <div>
                <h3 className="text-2xl font-bold text-blue-400 mb-2">
                  مستودع الأحداث
                </h3>
                <p className="text-gray-300">
                  عرض وإدارة جميع الأحداث المحللة
                </p>
              </div>
            </div>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-gray-200">
                <span className="text-green-400">✓</span>
                عرض جميع الأحداث في جدول منظم
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <span className="text-green-400">✓</span>
                تصدير وحذف الأحداث
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <span className="text-green-400">✓</span>
                عرض تفاصيل كل حدث
              </li>
            </ul>
            <Link
              to="/events-repository"
              className="mt-6 inline-block w-full text-center px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition"
            >
              عرض المستودع
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 text-center text-gray-500 text-sm">
        <p>Made with Manus</p>
      </footer>
    </div>
  );
}
