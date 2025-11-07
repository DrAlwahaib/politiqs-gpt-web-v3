import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { APP_TITLE } from '../const';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">{APP_TITLE}</h1>
          <div className="space-x-4 space-x-reverse">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                لوحة التحكم
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-indigo-600 hover:text-indigo-800 transition"
                >
                  تسجيل الدخول
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                  إنشاء حساب
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-5xl font-bold text-gray-900 mb-6">
          منصة التحليل السياسي المتقدمة
        </h2>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          احصل على تحليلات سياسية شاملة ومحايدة مدعومة بالذكاء الاصطناعي. نجمع
          المصادر من 7 لغات ونقدم تحليلاً معمقاً للأحداث السياسية.
        </p>
        <div className="space-x-4 space-x-reverse">
          <Link
            to="/register"
            className="inline-block bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition"
          >
            ابدأ الآن مجاناً
          </Link>
          <Link
            to="/subscription"
            className="inline-block bg-white text-indigo-600 px-8 py-3 rounded-lg text-lg font-semibold border-2 border-indigo-600 hover:bg-indigo-50 transition"
          >
            خطط الاشتراك
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">
          المميزات الرئيسية
        </h3>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-lg shadow-md">
            <div className="text-4xl mb-4">📊</div>
            <h4 className="text-xl font-bold mb-3">التحليل السياسي الشامل</h4>
            <p className="text-gray-600">
              تحليل معمق للأحداث السياسية مع جمع 120-150 مصدر من 7 لغات مختلفة
            </p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md">
            <div className="text-4xl mb-4">🎯</div>
            <h4 className="text-xl font-bold mb-3">المؤشرات والإحصائيات</h4>
            <p className="text-gray-600">
              تتبع المؤشرات السياسية والاقتصادية مع تحليلات بصرية متقدمة
            </p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md">
            <div className="text-4xl mb-4">📰</div>
            <h4 className="text-xl font-bold mb-3">تحليل الأحداث</h4>
            <p className="text-gray-600">
              استخراج الكيانات والسلوكيات والعوامل المؤثرة في الأحداث السياسية
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">
            كيف يعمل النظام؟
          </h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">1</span>
              </div>
              <h4 className="font-bold mb-2">أدخل النص أو الموضوع</h4>
              <p className="text-gray-600 text-sm">
                اكتب النص أو الموضوع الذي تريد تحليله
              </p>
            </div>
            <div className="text-center">
              <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">2</span>
              </div>
              <h4 className="font-bold mb-2">جمع المصادر</h4>
              <p className="text-gray-600 text-sm">
                نجمع 120-150 مصدر من 7 لغات مختلفة
              </p>
            </div>
            <div className="text-center">
              <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">3</span>
              </div>
              <h4 className="font-bold mb-2">التحليل بالذكاء الاصطناعي</h4>
              <p className="text-gray-600 text-sm">
                نستخدم GPT-4 لتحليل شامل ومحايد
              </p>
            </div>
            <div className="text-center">
              <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">4</span>
              </div>
              <h4 className="font-bold mb-2">احصل على التقرير</h4>
              <p className="text-gray-600 text-sm">
                تقرير شامل مع 10 أقسام تحليلية
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="mb-2">&copy; 2024 {APP_TITLE}. جميع الحقوق محفوظة.</p>
          <p className="text-gray-400 text-sm">
            منصة تحليل سياسي متقدمة مدعومة بالذكاء الاصطناعي
          </p>
        </div>
      </footer>
    </div>
  );
}
