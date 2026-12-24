import { FormEvent, useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { createInquiry } from '../../lib/supabase/queries/inquiries';
import { getPrograms } from '../../lib/supabase/queries/programs';
import { getContactInfo } from '../../lib/supabase/queries/siteContent';
import type { Program } from '../../types/database';

type ContactState = {
  name: string;
  phone: string;
  programId: string;
  message: string;
  privacyAgreed: boolean;
};

export default function Contact() {
  const [form, setForm] = useState<ContactState>({
    name: '',
    phone: '',
    programId: '',
    message: '',
    privacyAgreed: false,
  });
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [contactInfo, setContactInfo] = useState({
    phone: '02-6369-2580',
    email: 'hillshkim@gmail.com',
    addressLines: ['서울특별시 강남구 논현로72길 11', '지하1층'],
  });
  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [loadedPrograms, loadedContactInfo] = await Promise.all([getPrograms(), getContactInfo()]);
      setPrograms(loadedPrograms);
      setContactInfo(loadedContactInfo);
    } catch {
      setError('데이터를 불러오지 못했습니다');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const formatPhone = (value: string) => {
    const digits = value.replace(/[^0-9]/g, '').slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  };

  const isFormValid = form.name.trim() !== '' && form.phone.trim() !== '' && form.message.trim() !== '' && form.privacyAgreed;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setNotice(null);

    const selectedProgram = programs.find((program) => program.id === form.programId);

    const result = await createInquiry({
      name: form.name,
      phone: form.phone,
      programId: form.programId || null,
      programTitle: selectedProgram?.title ?? 'General Inquiry',
      message: form.message,
      privacyAgreed: form.privacyAgreed,
    });

    if (result.ok !== true) {
      setNotice(result.message);
      setSubmitting(false);
      return;
    }

    setNotice('문의가 정상적으로 접수되었습니다. 빠르게 연락드리겠습니다.');
    setForm({ name: '', phone: '', programId: '', message: '', privacyAgreed: false });
    setSubmitting(false);
  };

  if (loading) {
    return <LoadingState message="데이터를 불러오는 중..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => void load()} />;
  }

  return (
    <div className="foudre-page">
      <div className="foudre-container">
        <header className="foudre-header">
          <p className="foudre-eyebrow">Contact</p>
          <h1 className="foudre-title">K Model Crew</h1>
        </header>

        <div className="space-y-16">
          {/* Google Map */}
          <div>
            <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-normal text-[var(--color-foudre-pink)]">
              <MapPin size={16} /> Location
            </h3>
            <p className="mb-4 text-base font-bold leading-[1.45] text-[var(--color-deep-forest)]">{contactInfo.addressLines.join(', ')}</p>
            <iframe
              src="https://maps.google.com/maps?q=%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C+%EA%B0%95%EB%82%A8%EA%B5%AC+%EB%85%BC%ED%98%84%EB%A1%9C72%EA%B8%B8+11&t=&z=16&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="400"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="구글 지도 - 서울특별시 강남구 논현로72길 11"
              className="w-full rounded-[20px] border-2 border-[var(--color-foudre-pink)]"
            />
            <div className="mt-6 grid grid-cols-1 gap-4 rounded-[20px] border border-[rgba(0,82,45,0.18)] bg-white p-4 md:grid-cols-2">
              <a href={`tel:${contactInfo.phone}`} className="border-l-2 border-[var(--color-foudre-pink)] pl-3 text-lg font-bold text-[var(--color-deep-forest)] transition-colors hover:text-[var(--color-foudre-pink)] md:text-xl">
                {contactInfo.phone}
              </a>
              <a href={`mailto:${contactInfo.email}`} className="break-words border-l-2 border-[var(--color-foudre-pink)] pl-3 text-lg font-bold text-[var(--color-deep-forest)] transition-colors hover:text-[var(--color-foudre-pink)] md:text-xl">
                {contactInfo.email}
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="foudre-panel mx-auto max-w-2xl">
            <h2 className="mb-8 border-b-2 border-[var(--color-foudre-pink)] pb-3 font-[var(--font-beni)] text-5xl font-black uppercase leading-[0.82] tracking-normal text-[var(--color-foudre-pink)]">Send Us a Message</h2>
            <form data-testid="contact-form" className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-bold uppercase tracking-normal text-[rgba(0,82,45,0.72)] mb-2">Name</label>
                <input
                  data-testid="name-input"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full border-b border-[rgba(0,82,45,0.22)] bg-white py-3 text-[var(--color-deep-forest)] transition-colors focus:border-[var(--color-foudre-pink)] focus:outline-none"
                  placeholder="이름"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-normal text-[rgba(0,82,45,0.72)] mb-2">Phone</label>
                <input
                  data-testid="phone-input"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: formatPhone(e.target.value) }))}
                  className="w-full border-b border-[rgba(0,82,45,0.22)] bg-white py-3 text-[var(--color-deep-forest)] transition-colors focus:border-[var(--color-foudre-pink)] focus:outline-none"
                  placeholder="010-1234-5678"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-normal text-[rgba(0,82,45,0.72)] mb-2">Program</label>
                <select
                  data-testid="program-select"
                  value={form.programId}
                  onChange={(e) => setForm((prev) => ({ ...prev, programId: e.target.value }))}
                  className="w-full appearance-none border-b border-[rgba(0,82,45,0.22)] bg-white py-3 text-[var(--color-deep-forest)] transition-colors focus:border-[var(--color-foudre-pink)] focus:outline-none"
                >
                  <option value="">General Inquiry</option>
                  {programs.map((program) => (
                    <option key={program.id} value={program.id}>
                      {program.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-normal text-[rgba(0,82,45,0.72)] mb-2">Message</label>
                <textarea
                  data-testid="message-input"
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                  className="w-full resize-none border-b border-[rgba(0,82,45,0.22)] bg-white py-3 text-[var(--color-deep-forest)] transition-colors focus:border-[var(--color-foudre-pink)] focus:outline-none"
                  placeholder="문의사항"
                />
              </div>

              <label className="flex items-start gap-2 text-xs leading-relaxed text-[rgba(0,82,45,0.72)]">
                <input
                  data-testid="consent-checkbox"
                  type="checkbox"
                  checked={form.privacyAgreed}
                  onChange={(e) => setForm((prev) => ({ ...prev, privacyAgreed: e.target.checked }))}
                  className="mt-0.5"
                />
                개인정보 수집 및 상담 연락 목적의 이용에 동의합니다.
              </label>

              {notice && <p data-testid="form-notice" className="border-l-2 border-[var(--color-foudre-pink)] pl-3 text-sm text-[var(--color-deep-forest)]">{notice}</p>}

              <button
                data-testid="submit-btn"
                type="submit"
                disabled={!isFormValid || submitting}
                className="foudre-button mt-8 w-full disabled:opacity-50"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
