import React, { useState, useEffect } from 'react';
import { GraduationCap, CheckCircle, AlertCircle, Info } from 'lucide-react';

interface ClassSelectorModalProps {
  isOpen: boolean;
  currentClass: string;
  classList?: string[];
  onSelectClass: (selectedClass: string) => Promise<void>;
  isMandatory?: boolean;
}

export const ClassSelectorModal: React.FC<ClassSelectorModalProps> = ({
  isOpen,
  currentClass,
  classList = [],
  onSelectClass,
  isMandatory = false,
}) => {
  const [selected, setSelected] = useState<string>(currentClass || (classList[0] || ''));
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (currentClass) {
      setSelected(currentClass);
    } else if (classList.length > 0 && !selected) {
      setSelected(classList[0]);
    }
  }, [currentClass, classList]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) {
      setError('Silakan pilih kelas Anda terlebih dahulu.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onSelectClass(selected);
    } catch (err: any) {
      setError(err?.message || 'Gagal menyimpan kelas. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-[28px] shadow-2xl border border-[#E2E8F8] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#005AC1] via-blue-700 to-indigo-700 p-6 text-white text-center relative">
          <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-md">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-lg font-bold">Pilih Kelas Anda</h2>
          <p className="text-blue-100 text-xs mt-1">
            {isMandatory 
              ? 'Selamat datang! Silakan pilih kelas aktif Anda untuk mencatat laporan literasi.'
              : 'Pilih kelas tempat Anda belajar di sekolah.'}
          </p>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Daftar Kelas Sekolah
              </label>
              <span className="text-[10px] font-bold text-slate-500">
                {classList.length} Kelas Terdaftar
              </span>
            </div>

            {classList.length === 0 ? (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-xs flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Belum Ada Daftar Kelas</p>
                  <p className="text-[11px] mt-0.5 text-amber-700">Daftar kelas belum diatur di Pengaturan Sekolah oleh Guru/Admin Perpustakaan.</p>
                </div>
              </div>
            ) : (
              <div className="max-h-60 overflow-y-auto pr-1 grid grid-cols-3 gap-2 scrollbar-thin">
                {classList.map((cls) => {
                  const isSelected = selected === cls;
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setSelected(cls)}
                      className={`py-2.5 px-3 rounded-full text-xs font-medium text-center transition-all flex items-center justify-center gap-1 cursor-pointer ${
                        isSelected
                          ? 'bg-[#005AC1] text-white font-bold shadow-xs'
                          : 'bg-[#F3F4F9] text-slate-700 hover:bg-[#D8E2FF] hover:text-[#001A41]'
                      }`}
                    >
                      <span>{cls}</span>
                      {isSelected && <CheckCircle className="w-3.5 h-3.5 text-white shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !selected || classList.length === 0}
              className="w-full py-3 px-4 bg-[#005AC1] hover:bg-[#00479A] text-white font-bold text-xs rounded-full transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Simpan Kelas'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
