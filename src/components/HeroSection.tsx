import React from 'react';
import { ArrowRight, MapPin, ShieldCheck, Truck, Wrench } from 'lucide-react';
import type { StoreSettings } from '../types/store';

interface HeroSectionProps {
  settings: StoreSettings;
  onNavigateSection: (sectionId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  onNavigateSection,
}) => {
  return (
    <section id="inicio" className="bg-[#0F131A] text-white border-b border-[#1E2532]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left column: Focal Headline & Actions */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#93C5FD] mb-4">
              Porto Nacional, TO · Venda e Assistência Especializada
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.08] text-white text-balance mb-6">
              Celulares, informática e manutenção técnica de confiança.
            </h1>

            <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-2xl mb-8">
              Na <strong className="text-white font-semibold">{settings.companyName}</strong> você
              encontra smartphones novos e seminovos revisados, notebooks, computadores,
              tablets e acessórios originais — além de bancada técnica para reparo de
              telas, baterias, placas e sistemas com serviço de busca e entrega.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigateSection('catalogo')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#1E54D7] hover:bg-[#2B66F6] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93C5FD]"
              >
                <span>Ver Catálogo</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateSection('assistencia')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-transparent hover:bg-white/10 text-white border border-white/25 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93C5FD]"
              >
                <Wrench className="w-4 h-4 text-[#93C5FD]" />
                <span>Solicitar Assistência</span>
              </button>
            </div>
          </div>

          {/* Right column: Real Storefront Photo (HD sharpened) */}
          <div className="lg:col-span-5 flex">
            <div className="relative w-full aspect-[4/5] sm:aspect-[3/4] max-h-[500px] rounded-xl overflow-hidden border border-[#262E3D] bg-[#171C26]">
              <img
                src="/src/assets/images/brazcell_fachada_hd_1797551633643.jpg"
                alt="Fachada oficial da loja Braz Cell em Porto Nacional, TO"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F131A]/95 via-[#0F131A]/75 to-transparent p-5 pt-14">
                <div className="flex items-start gap-2.5 text-sm text-white">
                  <MapPin className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Loja Física Braz Cell</p>
                    <p className="text-xs text-[#CBD5E1] mt-0.5">{settings.address}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column structured trust strip below Hero split */}
        <div className="mt-12 pt-8 border-t border-[#1E2532] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#60A5FA] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-white">
                Aparelhos Novos e Seminovos
              </h2>
              <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                Celulares, notebooks, PCs e tablets testados com garantia e procedência.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Wrench className="w-5 h-5 text-[#60A5FA] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-white">
                Assistência Especializada
              </h2>
              <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                Troca de tela, bateria, conectores, reparo em placas e formatação.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#60A5FA] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-white">
                Buscamos Seu Aparelho
              </h2>
              <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                Leva e traz em Porto Nacional: {settings.pickupHours}.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#60A5FA] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-white">
                Atendimento Direto
              </h2>
              <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                Feche pedidos e orçamentos direto pelo WhatsApp {settings.phoneDisplay}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
