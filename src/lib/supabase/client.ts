// 별도 패키지 없이 Supabase REST API(PostgREST)를 호출합니다.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export interface ProgramOption {
    id: string;
    title: string;
}

export interface NewInquiry {
    name: string;
    phone: string;
    program_id: string | null;
    message: string | null;
    privacy_agreed: boolean;
}

async function request(path: string, init: RequestInit = {}): Promise<Response> {
    if (!SUPABASE_URL || !SUPABASE_KEY) {
        throw new Error('Supabase 환경 변수가 설정되지 않았습니다.');
    }

    const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
        ...init,
        headers: {
            apikey: SUPABASE_KEY,
            'Content-Type': 'application/json',
            ...init.headers,
        },
    });

    if (!response.ok) {
        throw new Error(`Supabase 요청 실패 (${response.status})`);
    }

    return response;
}

export async function getActivePrograms(): Promise<ProgramOption[]> {
    const response = await request('programs?select=id,title&is_active=eq.true&order=display_order');
    return response.json();
}

export async function createInquiry(inquiry: NewInquiry): Promise<void> {
    // 방문자에게는 조회 권한이 없으므로 저장 결과를 돌려받지 않습니다.
    await request('inquiries', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify(inquiry),
    });
}
