import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shirt, LogIn, Sparkles, SearchCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Giriş başarısız. Sunucu bağlantısını kontrol edin.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fillAdminDemo = () => {
    setUsername('admin');
    setPassword('123456');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        <div className="bg-gradient-to-r from-sky-600 to-indigo-600 p-7 text-white text-center">
          <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center mx-auto mb-3 shadow-inner">
            <Shirt className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Çamaşırhane & Kuru Temizleme ERP</h1>
          <p className="text-sky-100 text-sm mt-1">Yönetim ve Sipariş Takip Paneli</p>
        </div>

        <div className="p-7">
          {error && (
            <div className="mb-4 flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Kullanıcı Adı
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Örn: admin"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Şifre</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-sky-600/25 transition"
            >
              <LogIn className="w-4 h-4" />
              {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-slate-100 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 text-center">
              Sunum İçin Hızlı Doldur (Admin)
            </div>
            <button
              type="button"
              onClick={fillAdminDemo}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-semibold transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Admin Bilgilerini Doldur (YOUSEF TALJBINI)
            </button>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <Link
              to="/track"
              className="inline-flex items-center gap-2 text-sm font-semibold text-sky-600 hover:text-sky-700"
            >
              <SearchCheck className="w-4 h-4" />
              Müşteri Sipariş Takip Ekranı (Girişsiz)
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
