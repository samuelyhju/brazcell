import React from 'react';
import {
  Clock,
  ExternalLink,
  Instagram,
  MapPin,
  Phone,
  Truck,
} from 'lucide-react';
import type { StoreSettings } from '../types/store';

interface AboutLocationSectionProps {
  settings: StoreSettings;
}

export const AboutLocationSection: React.FC<AboutLocationSectionProps> = ({
  settings,
}) => {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${settings.companyName} ${settings.address}`
  )}`;

  const instagramClean = settings.instagramHandle.replace(/^@/, '');
  const instagramUrl = `https://www.instagram.com/${instagramClean}/`;

  return (
    <section id="localizacao" className="py-16 lg:py-20 bg-[#F7F8FA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: About Braz Cell */}
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E54D7] mb-2">
              Sobre a Braz Cell
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] text-balance mb-5">
              Referência em tecnologia e manutenção em Porto Nacional
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-[#475569] leading-relaxed">
              <p>
                A <strong className="text-[#0F172A]">{settings.companyName}</strong>{' '}
                nasceu com o propósito de oferecer atendimento transparente,
                aparelhos de procedência comprovada e assistência técnica de alto
                nível em Porto Nacional e região.
              </p>
              <p>
                Seja na escolha de um celular novo ou seminovo revisado, na
                montagem de um computador sob medida ou no reparo urgente do seu
                aparelho de trabalho, você fala diretamente com quem entende da
                bancada e garante o serviço.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5 pt-6 border-t border-[#E2E7F0]">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Checklist Técnico Real
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-relaxed">
                  Todo seminovo passa por testes de bateria, câmeras, sensores e
                  conectividade antes de ir para a vitrine.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Coleta Sem Complicação
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-relaxed">
                  Não consegue ir até a loja? Buscamos e devolvemos seu aparelho
                  com segurança ({settings.pickupHours}).
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Location & Hours Card */}
          <div className="lg:col-span-6 bg-white border border-[#E2E7F0] rounded-xl p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-[#0F172A] mb-6">
              Onde estamos e horários
            </h3>

            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#1E54D7] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">
                    Endereço da Loja
                  </p>
                  <p className="text-sm font-medium text-[#0F172A] mt-0.5">
                    {settings.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-[#1E54D7] shrink-0 mt-0.5" />
                <div className="w-full">
                  <p className="text-xs font-semibold text-[#64748B] mb-1.5">
                    Horários de Atendimento
                  </p>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    <div>
                      <dt className="text-xs text-[#64748B]">Segunda à Sexta</dt>
                      <dd className="font-medium text-[#0F172A]">
                        {settings.hoursWeekday}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#64748B]">Sábado</dt>
                      <dd className="font-medium text-[#0F172A]">
                        {settings.hoursSaturday}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#64748B]">Domingo</dt>
                      <dd className="font-medium text-[#0F172A]">
                        {settings.hoursSunday}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#64748B] inline-flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-[#1E54D7]" />
                        <span>Buscamos seu aparelho</span>
                      </dt>
                      <dd className="font-medium text-[#0F172A]">
                        {settings.pickupHours}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#1E54D7] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">
                    WhatsApp e Telefone
                  </p>
                  <p className="font-mono-num text-sm font-semibold text-[#0F172A] mt-0.5">
                    {settings.phoneDisplay}
                  </p>
                  {settings.landline &&
                    settings.landline !== settings.phoneDisplay && (
                      <p className="font-mono-num text-xs text-[#475569] mt-0.5">
                        Fixo: {settings.landline}
                      </p>
                    )}
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Instagram className="w-5 h-5 text-[#1E54D7] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">
                    Instagram Oficial
                  </p>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-[#1E54D7] hover:underline mt-0.5 inline-block"
                  >
                    {settings.instagramHandle}
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-7 pt-6 border-t border-[#F1F5F9]">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0F131A] hover:bg-[#1E54D7] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <MapPin className="w-4 h-4" />
                <span>Abrir Rota no Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
