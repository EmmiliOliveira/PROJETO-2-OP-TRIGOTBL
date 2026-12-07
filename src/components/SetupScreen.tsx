import React, { useMemo, useState } from 'react';
import { ArrowLeft, Anchor, Ship } from 'lucide-react';
import { OcrimLogo, TblLogo } from './BrandLogos';
import { formatCodeDate, validateOperationSetup } from '../utils/operationLogic';

interface SetupScreenProps {
  onBack: () => void;
  onStart: (data: { navio: string; plf: string; balsa: string }) => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({ onBack, onStart }) => {
  const [navio, setNavio] = useState('');
  const [plf, setPlf] = useState('');
  const [balsa, setBalsa] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'navio' | 'plf' | 'balsa', string>>>({});

  const codeDate = useMemo(() => formatCodeDate(new Date()), []);

  const cleanBalsa = balsa.trim().toUpperCase();
  const cleanNavio = navio.trim().toUpperCase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateOperationSetup({ navio, plf, balsa });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    onStart({
      navio: navio.trim().toUpperCase(),
      plf: plf.trim().toUpperCase(),
      balsa: balsa.trim().toUpperCase(),
    });
  };

  return (
    <div
      className="min-h-dvh w-full flex flex-col"
      style={{
        background:
          'linear-gradient(180deg, #e5f1fc 0%, #d4e6f8 60%, #c6dff6 100%)',
      }}
    >
      {/* Frosted Top App Bar matching Granel Screenshot 2 */}
      <header className="sticky top-0 z-20 w-full bg-white/80 backdrop-blur-md border-b border-[#cde0f2]">
        <div className="max-w-md md:max-w-xl mx-auto px-4 min-h-[56px] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar para tela inicial"
            className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-xl text-[#17416b] hover:bg-[#e5f0fb] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2b65a3]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <TblLogo size="sm" className="h-8" />
            <span className="text-base sm:text-lg font-extrabold text-[#164069] tracking-tight whitespace-nowrap">
              Nova Operação
            </span>
          </div>

          <div className="w-9 flex justify-end">
            <OcrimLogo size="sm" className="h-9" />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md md:max-w-xl mx-auto px-4 sm:px-5 py-5 flex flex-col gap-5">
        {/* Top Hero Gradient Blue Code Card matching Granel Screenshot 2 */}
        <section
          aria-label="Código automático da operação"
          className="w-full rounded-3xl bg-gradient-to-b from-[#4e90d2] to-[#3a7dc1] border border-[#2c66a3] px-5 py-4 shadow-[0_10px_24px_-8px_rgba(26,75,130,0.42)] text-center overflow-x-auto"
        >
          <p className="text-xs font-semibold text-white/85 mb-1">
            Código Automático da Operação
          </p>
          <p
            data-testid="operation-code-preview"
            className="font-mono-tabular text-sm sm:text-base font-extrabold tracking-wide whitespace-nowrap"
          >
            <span className="text-white">OP_OCRIM_{codeDate}_</span>
            <span className={cleanBalsa ? 'text-[#ffe699]' : 'text-[#ffd4d4]'}>
              {cleanBalsa || '[BALSA]'}
            </span>
            <span className="text-white">_</span>
            <span className={cleanNavio ? 'text-[#ffe699]' : 'text-[#ffd4d4]'}>
              {cleanNavio || 'NAVIO'}
            </span>
          </p>
        </section>

        {/* Elevated White Form Card matching Granel Screenshot 2 */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col flex-1 justify-between gap-6"
        >
          <div className="w-full rounded-3xl bg-white border border-[#d4e4f4] p-5 sm:p-6 shadow-[0_10px_28px_-8px_rgba(22,64,105,0.14)] flex flex-col gap-5">
            {/* Dual Brand Lockup Strip inside top of form */}
            <div className="flex items-center justify-center gap-6 pb-3 border-b border-[#e8f1fa]">
              <OcrimLogo size="sm" className="h-12" />
              <div className="h-8 w-px bg-[#d6e5f3]" aria-hidden="true" />
              <TblLogo size="sm" className="h-10" />
            </div>

            {/* NAVIO Field */}
            <div>
              <label
                htmlFor="input-navio"
                className="block text-sm font-bold text-[#164069] mb-1.5"
              >
                NAVIO: <span className="text-[#c55a11]">*</span>
              </label>
              <div className="flex items-center gap-2.5 bg-[#f2f7fc] rounded-2xl px-4 min-h-[52px] border border-[#cde0f2] focus-within:border-[#3a7dc1] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#3a7dc1]/20 transition-all">
                <Ship className="w-4 h-4 text-[#4f8fd0] shrink-0" />
                <input
                  id="input-navio"
                  name="navio"
                  type="text"
                  autoComplete="off"
                  placeholder="Ex: APOGEE SPIRIT"
                  value={navio}
                  onChange={(e) => {
                    setNavio(e.target.value);
                    if (errors.navio) setErrors((prev) => ({ ...prev, navio: undefined }));
                  }}
                  className="w-full bg-transparent text-[#102e4d] font-semibold text-sm sm:text-base uppercase placeholder:normal-case placeholder:text-[#7a94b0] focus:outline-none"
                />
              </div>
              {errors.navio && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-[#b91c1c]">
                  {errors.navio}
                </p>
              )}
            </div>

            {/* PLF Field */}
            <div>
              <label
                htmlFor="input-plf"
                className="block text-sm font-bold text-[#164069] mb-1.5"
              >
                PLF: <span className="text-[#c55a11]">*</span>
              </label>
              <div className="flex items-center gap-2.5 bg-[#f2f7fc] rounded-2xl px-4 min-h-[52px] border border-[#cde0f2] focus-within:border-[#3a7dc1] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#3a7dc1]/20 transition-all">
                <Anchor className="w-4 h-4 text-[#4f8fd0] shrink-0" />
                <input
                  id="input-plf"
                  name="plf"
                  type="text"
                  autoComplete="off"
                  placeholder="Ex: JOAQUIM TBL 88"
                  value={plf}
                  onChange={(e) => {
                    setPlf(e.target.value);
                    if (errors.plf) setErrors((prev) => ({ ...prev, plf: undefined }));
                  }}
                  className="w-full bg-transparent text-[#102e4d] font-semibold text-sm sm:text-base uppercase placeholder:normal-case placeholder:text-[#7a94b0] focus:outline-none"
                />
              </div>
              {errors.plf && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-[#b91c1c]">
                  {errors.plf}
                </p>
              )}
            </div>

            {/* BALSA Field */}
            <div>
              <label
                htmlFor="input-balsa"
                className="block text-sm font-bold text-[#164069] mb-1.5"
              >
                BALSA: <span className="text-[#c55a11]">*</span>
              </label>
              <div className="flex items-center gap-2.5 bg-[#f2f7fc] rounded-2xl px-4 min-h-[52px] border border-[#cde0f2] focus-within:border-[#3a7dc1] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#3a7dc1]/20 transition-all">
                <span className="font-mono-tabular text-xs font-extrabold text-[#4f8fd0] shrink-0">
                  #
                </span>
                <input
                  id="input-balsa"
                  name="balsa"
                  type="text"
                  autoComplete="off"
                  placeholder="Ex: 715"
                  value={balsa}
                  onChange={(e) => {
                    setBalsa(e.target.value);
                    if (errors.balsa) setErrors((prev) => ({ ...prev, balsa: undefined }));
                  }}
                  className="w-full bg-transparent text-[#102e4d] font-semibold text-sm sm:text-base uppercase placeholder:normal-case placeholder:text-[#7a94b0] focus:outline-none"
                />
              </div>
              {errors.balsa && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-[#b91c1c]">
                  {errors.balsa}
                </p>
              )}
            </div>
          </div>

          {/* Signature Cream-Gold Elevated CTA matching Granel FINALIZAR #1 button */}
          <div className="pb-4">
            <button
              type="submit"
              className="w-full min-h-[58px] px-8 rounded-2xl bg-[#fef6dc] hover:bg-[#fceec2] active:scale-[0.985] border-2 border-[#e3c05e] text-[#143b63] font-extrabold text-lg tracking-wide shadow-[0_8px_20px_-6px_rgba(180,138,30,0.3)] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
            >
              INICIAR
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};
