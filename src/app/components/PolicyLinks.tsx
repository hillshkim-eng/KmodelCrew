import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { cn } from './ui/utils';

type PolicySection = {
  title: string;
  body: string[];
};

type PolicyDocument = {
  label: string;
  title: string;
  description: string;
  sections: PolicySection[];
};

const effectiveDate = '2026.05.09';

const termsDocument: PolicyDocument = {
  label: '이용약관',
  title: '이용약관',
  description: `K Model Crew Academy & Agency 서비스 이용 기준입니다. 시행일: ${effectiveDate}`,
  sections: [
    {
      title: '제1조 목적',
      body: [
        '본 약관은 K Model Crew Academy & Agency(이하 “회사”)가 제공하는 모델 교육, 프로필 제작, 매니지먼트 상담, 프로그램 안내 및 관련 온라인 서비스 이용에 관한 권리와 의무를 정합니다.',
      ],
    },
    {
      title: '제2조 서비스의 내용',
      body: [
        '회사는 웹사이트를 통해 교육 프로그램 소개, 상담 신청, 문의 접수, 갤러리 및 활동 콘텐츠 제공, 기타 회사가 정하는 서비스를 제공합니다.',
        '회사는 운영상 필요에 따라 서비스의 일부를 변경하거나 중단할 수 있으며, 중요한 변경이 있는 경우 가능한 방법으로 사전 안내합니다.',
      ],
    },
    {
      title: '제3조 이용자의 의무',
      body: [
        '이용자는 신청 및 문의 시 정확한 정보를 입력해야 하며, 타인의 정보를 무단으로 사용하거나 허위 내용을 제출해서는 안 됩니다.',
        '이용자는 회사와 제3자의 명예, 권리, 저작권을 침해하거나 서비스 운영을 방해하는 행위를 해서는 안 됩니다.',
      ],
    },
    {
      title: '제4조 상담 및 프로그램 신청',
      body: [
        '웹사이트의 상담 신청은 프로그램 등록 확정을 의미하지 않으며, 회사의 개별 안내와 확인 절차를 거쳐 최종 진행 여부가 결정됩니다.',
        '프로그램 일정, 비용, 운영 방식은 과정별 안내 또는 개별 상담 내용에 따릅니다.',
      ],
    },
    {
      title: '제5조 콘텐츠와 저작권',
      body: [
        '웹사이트에 게시된 로고, 사진, 영상, 문구, 디자인 등 콘텐츠의 권리는 회사 또는 정당한 권리자에게 있습니다.',
        '이용자는 회사의 사전 동의 없이 콘텐츠를 복제, 배포, 게시, 상업적으로 이용할 수 없습니다.',
      ],
    },
    {
      title: '제6조 면책 및 책임 제한',
      body: [
        '회사는 천재지변, 통신 장애, 외부 플랫폼 장애 등 회사의 합리적 통제를 벗어난 사유로 서비스를 제공할 수 없는 경우 책임을 제한할 수 있습니다.',
        '회사는 이용자가 입력한 정보의 오류 또는 이용자 간 분쟁으로 발생한 손해에 대해 회사의 고의 또는 중대한 과실이 없는 한 책임을 지지 않습니다.',
      ],
    },
    {
      title: '제7조 준거법 및 분쟁 해결',
      body: [
        '본 약관은 대한민국 법령을 기준으로 해석하며, 서비스 이용과 관련한 분쟁은 상호 협의로 해결하는 것을 원칙으로 합니다.',
        '협의가 어려운 경우 관할 법원은 관련 법령에 따릅니다.',
      ],
    },
  ],
};

const privacyDocument: PolicyDocument = {
  label: '개인정보처리방침',
  title: '개인정보처리방침',
  description: `K Model Crew Academy & Agency의 개인정보 처리 기준입니다. 시행일: ${effectiveDate}`,
  sections: [
    {
      title: '1. 처리하는 개인정보 항목',
      body: [
        '회사는 상담 및 문의 응대를 위해 이름, 연락처, 희망 프로그램, 문의 내용을 수집할 수 있습니다.',
        '서비스 이용 과정에서 접속 일시, 브라우저 정보 등 운영에 필요한 최소한의 기술 정보가 자동으로 생성될 수 있습니다.',
      ],
    },
    {
      title: '2. 개인정보의 처리 목적',
      body: [
        '수집한 개인정보는 상담 신청 확인, 프로그램 안내, 문의 응대, 수강 및 매니지먼트 관련 연락, 서비스 운영 개선을 위해 이용합니다.',
        '회사는 수집 목적과 다른 용도로 개인정보를 이용하지 않으며, 목적이 변경되는 경우 필요한 절차를 진행합니다.',
      ],
    },
    {
      title: '3. 보유 및 이용 기간',
      body: [
        '상담 및 문의 정보는 응대 완료 후 원칙적으로 3년간 보관한 뒤 파기합니다. 단, 관계 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관할 수 있습니다.',
        '이용자가 삭제 또는 처리 정지를 요청하고 보관 의무가 없는 경우 지체 없이 필요한 조치를 진행합니다.',
      ],
    },
    {
      title: '4. 제3자 제공 및 처리위탁',
      body: [
        '회사는 이용자의 동의가 있거나 법령에 근거가 있는 경우를 제외하고 개인정보를 제3자에게 제공하지 않습니다.',
        '개인정보 처리 업무를 외부에 위탁하게 되는 경우 위탁받는 자, 위탁 업무, 보유 기간 등 필요한 사항을 안내합니다.',
      ],
    },
    {
      title: '5. 개인정보의 파기',
      body: [
        '보유 기간이 지나거나 처리 목적이 달성된 개인정보는 복구 또는 재생이 어렵도록 안전하게 파기합니다.',
        '전자적 파일은 복구가 어려운 방식으로 삭제하며, 종이 문서는 분쇄 또는 소각합니다.',
      ],
    },
    {
      title: '6. 이용자와 법정대리인의 권리',
      body: [
        '이용자는 본인의 개인정보에 대해 열람, 정정, 삭제, 처리정지를 요청할 수 있습니다.',
        '회사는 본인 확인 후 관련 법령에 따라 지체 없이 조치하며, 권리 행사는 아래 연락처를 통해 요청할 수 있습니다.',
      ],
    },
    {
      title: '7. 안전성 확보 조치',
      body: [
        '회사는 개인정보 접근 권한 관리, 접속기록 관리, 보안 프로그램 적용, 전송 구간 보호 등 합리적인 보호 조치를 시행합니다.',
        '개인정보를 처리하는 담당자를 최소화하고 내부 관리 기준을 통해 안전하게 관리합니다.',
      ],
    },
    {
      title: '8. 개인정보 보호책임자',
      body: [
        '책임자: K Model Crew Academy & Agency',
        '연락처: 02-6369-2580 / hillshkim@gmail.com',
        '개인정보 관련 문의, 열람 청구, 불만 처리 요청은 위 연락처로 접수할 수 있습니다.',
      ],
    },
    {
      title: '9. 방침의 변경',
      body: [
        '본 개인정보처리방침은 법령, 서비스 내용, 개인정보 처리 방식이 변경되는 경우 갱신될 수 있습니다.',
        '중요한 변경이 있는 경우 웹사이트를 통해 안내합니다.',
      ],
    },
  ],
};

const documents = [termsDocument, privacyDocument];

function PolicyDialog({ document }: { document: PolicyDocument }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="text-left font-bold underline-offset-4 transition-colors hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-foudre-pink)] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        >
          {document.label}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[86vh] overflow-hidden border-[rgba(0,82,45,0.18)] bg-[var(--color-pale-canvas)] p-0 text-[var(--color-deep-forest)] sm:max-w-3xl">
        <DialogHeader className="border-b border-[rgba(0,82,45,0.14)] px-5 py-5 pr-12 text-left sm:px-7">
          <DialogTitle className="font-[var(--font-beni)] text-[clamp(2.5rem,9vw,4.25rem)] font-black uppercase leading-[0.78] tracking-normal text-[var(--color-foudre-pink)]">
            {document.title}
          </DialogTitle>
          <DialogDescription className="text-sm font-bold leading-relaxed text-[rgba(0,82,45,0.68)]">
            {document.description}
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[62vh] space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
          {document.sections.map((section) => (
            <section key={section.title} className="space-y-2">
              <h3 className="text-base font-black leading-tight text-[var(--color-deep-forest)]">
                {section.title}
              </h3>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="text-sm leading-[1.7] text-[rgba(0,82,45,0.72)]">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function PolicyLinks({
  className,
  tone = 'light',
}: {
  className?: string;
  tone?: 'light' | 'dark';
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-2 text-xs tracking-normal',
        tone === 'dark'
          ? 'text-[rgba(255,248,246,0.66)]'
          : 'text-[rgba(0,82,45,0.6)]',
        className,
      )}
    >
      {documents.map((document, index) => (
        <div key={document.label} className="flex items-center gap-4">
          {index > 0 ? (
            <span
              aria-hidden="true"
              className={tone === 'dark' ? 'text-[rgba(255,248,246,0.26)]' : 'text-[rgba(0,82,45,0.24)]'}
            >
              |
            </span>
          ) : null}
          <PolicyDialog document={document} />
        </div>
      ))}
    </div>
  );
}
