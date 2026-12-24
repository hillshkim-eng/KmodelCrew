import { useState, useEffect, useCallback } from "react";
import { ArrowDown, ArrowUp, Image as ImageIcon, Plus, Save, Trash2, Upload, Video, X } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { LoadingState } from "../../components/ui/LoadingState";
import { ErrorState } from "../../components/ui/ErrorState";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "../../components/ui/dialog";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import type { ContentImageRow } from "../../../types/database";
import type { HeroMediaType } from "../../../lib/supabase/queries/siteContent";
import {
  getAdminGalleryImages, createGalleryImage, deleteGalleryImage,
  getAdminHeroSection, updateAdminHeroSection, uploadImage,
} from "../../../lib/supabase/queries/admin";

const sections = [
  { key: "hero_section", label: "히어로", kind: "hero" },
  { key: "awards", label: "수상", kind: "gallery" },
  { key: "academy_gallery", label: "아카데미", kind: "gallery" },
  { key: "activities_gallery", label: "활동", kind: "gallery" },
] as const;

export const HERO_VIDEO_MAX_BYTES = 120 * 1024 * 1024;
export const HERO_VIDEO_MAX_LABEL = "120MB";

export function isHeroVideoOverUploadLimit(file: File) {
  return file.type.startsWith("video/") && file.size > HERO_VIDEO_MAX_BYTES;
}

function parseHeroImageUrls(value: string): string[] {
  const seen = new Set<string>();
  return value
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter((url) => {
      if (!url || seen.has(url)) return false;
      seen.add(url);
      return true;
    });
}

function formatHeroImageUrls(urls: string[] = []) {
  return urls.join("\n");
}

function appendHeroImageUrls(currentValue: string, urls: string[]) {
  return formatHeroImageUrls(parseHeroImageUrls([...parseHeroImageUrls(currentValue), ...urls].join("\n")));
}

type AdminGalleryProps = {
  initialTab?: string;
};

export default function AdminGallery({ initialTab = "awards" }: AdminGalleryProps = {}) {
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [images, setImages] = useState<ContentImageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [heroMediaUrl, setHeroMediaUrl] = useState("");
  const [heroMediaType, setHeroMediaType] = useState<HeroMediaType>("video");
  const [heroPosterUrl, setHeroPosterUrl] = useState("");
  const [heroImageUrlsText, setHeroImageUrlsText] = useState("");
  const [heroSaving, setHeroSaving] = useState(false);

  const load = useCallback(async (section: string) => {
    setLoading(true);
    setError(null);
    try {
      if (section === "hero_section") {
        const hero = await getAdminHeroSection();
        const imageUrls = hero?.mediaType === "image"
          ? (hero.imageUrls && hero.imageUrls.length > 0 ? hero.imageUrls : hero.mediaUrl ? [hero.mediaUrl] : [])
          : [];
        setHeroMediaUrl(hero?.mediaUrl ?? "");
        setHeroMediaType(hero?.mediaType ?? "video");
        setHeroPosterUrl(hero?.posterUrl ?? "");
        setHeroImageUrlsText(formatHeroImageUrls(imageUrls));
        setImages([]);
        return;
      }

      const data = await getAdminGalleryImages(section);
      setImages(data);
    } catch {
      setError('섹션 데이터를 불러오지 못했습니다');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(activeTab); }, [activeTab, load]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const result = await uploadImage("site", file, { directory: "gallery" });
    if (result.url) {
      setImageUrl(result.url);
    } else {
      alert(result.error);
    }
    setUploading(false);
  };

  const handleHeroFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const hasImages = files.some((file) => file.type.startsWith("image/"));
    const hasVideos = files.some((file) => file.type.startsWith("video/"));

    if (hasImages && hasVideos) {
      alert("사진과 영상은 한 번에 같이 업로드할 수 없습니다.");
      e.target.value = "";
      return;
    }

    if (hasVideos && files.length > 1) {
      alert("영상은 한 번에 하나만 업로드할 수 있습니다.");
      e.target.value = "";
      return;
    }

    const nextMediaType: HeroMediaType = hasImages ? "image" : "video";
    const oversizedVideo = files.find(isHeroVideoOverUploadLimit);
    if (oversizedVideo) {
      alert(`영상은 최대 ${HERO_VIDEO_MAX_LABEL}까지만 업로드할 수 있습니다.`);
      e.target.value = "";
      return;
    }

    setUploading(true);
    const uploadedUrls: string[] = [];

    for (const file of files) {
      const result = await uploadImage("site", file, { directory: "hero" });
      if (result.url) {
        uploadedUrls.push(result.url);
        continue;
      }

      alert(result.error);
      break;
    }

    if (uploadedUrls.length > 0) {
      setHeroMediaType(nextMediaType);
      if (nextMediaType === "image") {
        const nextText = appendHeroImageUrls(heroImageUrlsText, uploadedUrls);
        const nextUrls = parseHeroImageUrls(nextText);
        setHeroImageUrlsText(nextText);
        setHeroMediaUrl(nextUrls[0] ?? uploadedUrls[0]);
      } else {
        setHeroMediaUrl(uploadedUrls[0]);
      }
    }

    setUploading(false);
    e.target.value = "";
  };

  const handleHeroSave = async () => {
    const heroImageUrls = parseHeroImageUrls(heroImageUrlsText);
    const nextMediaUrl = heroMediaType === "image"
      ? heroImageUrls[0] ?? ""
      : heroMediaUrl.trim();

    if (!nextMediaUrl) return;

    setHeroSaving(true);
    const result = await updateAdminHeroSection({
      mediaUrl: nextMediaUrl,
      mediaType: heroMediaType,
      posterUrl: heroMediaType === "video" ? heroPosterUrl || null : null,
      imageUrls: heroMediaType === "image" ? heroImageUrls : undefined,
    });

    if (!result.ok) {
      alert(result.error);
    } else {
      await load("hero_section");
    }

    setHeroSaving(false);
  };

  const handleAdd = async () => {
    if (!imageUrl.trim()) return;
    setSaving(true);
    const result = await createGalleryImage(activeTab, imageUrl, altText || undefined);
    if (result.ok) {
      setAddOpen(false);
      setImageUrl("");
      setAltText("");
      await load(activeTab);
    } else {
      alert(result.error);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteId || deleting) return;

    setDeleting(true);
    setDeleteError(null);

    const result = await deleteGalleryImage(deleteId);

    if (result.ok) {
      setDeleteId(null);
      await load(activeTab);
    } else {
      setDeleteError(result.error ?? "삭제 중 오류가 발생했습니다.");
    }
    setDeleting(false);
  };

  const closeDeleteDialog = () => {
    if (deleting) return;
    setDeleteId(null);
    setDeleteError(null);
  };

  const openAdd = () => {
    setImageUrl("");
    setAltText("");
    setAddOpen(true);
  };

  const openDelete = (id: string) => {
    setDeleteId(id);
    setDeleteError(null);
    setDeleting(false);
  };

  const isHeroTab = activeTab === "hero_section";
  const activeSection = sections.find(s => s.key === activeTab);
  const heroImageUrls = parseHeroImageUrls(heroImageUrlsText);
  const heroPreviewImageUrl = heroMediaType === "image" ? heroImageUrls[0] ?? "" : heroMediaUrl;
  const canSaveHero = heroMediaType === "image" ? heroImageUrls.length > 0 : heroMediaUrl.trim().length > 0;

  const updateHeroImageOrder = (fromIndex: number, toIndex: number) => {
    const nextUrls = [...heroImageUrls];
    const [movedUrl] = nextUrls.splice(fromIndex, 1);
    if (!movedUrl) return;

    nextUrls.splice(toIndex, 0, movedUrl);
    setHeroImageUrlsText(formatHeroImageUrls(nextUrls));
    setHeroMediaUrl(nextUrls[0] ?? "");
  };

  const removeHeroImageUrl = (index: number) => {
    const nextUrls = heroImageUrls.filter((_, currentIndex) => currentIndex !== index);
    setHeroImageUrlsText(formatHeroImageUrls(nextUrls));
    setHeroMediaUrl(nextUrls[0] ?? "");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">갤러리 관리</h1>
          <p className="text-sm text-gray-500 mt-1">히어로와 갤러리 이미지를 섹션별로 관리할 수 있습니다.</p>
        </div>
        {!isHeroTab && (
          <Button onClick={openAdd}>
            <Plus size={16} />
            이미지 추가
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList>
          {sections.map((s) => (
            <TabsTrigger key={s.key} value={s.key}>{s.label}</TabsTrigger>
          ))}
        </TabsList>

        {sections.map((s) => (
          <TabsContent key={s.key} value={s.key}>
            {s.kind === "hero" ? (
              loading ? (
                <LoadingState message="히어로 섹션을 불러오는 중..." />
              ) : error ? (
                <ErrorState message={error} onRetry={() => void load(activeTab)} />
              ) : (
                <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
                  <div className="overflow-hidden rounded-lg border bg-black">
                    <div className="relative aspect-video w-full">
                      {!heroPreviewImageUrl ? (
                        <div className="flex h-full items-center justify-center bg-gray-950 text-sm text-gray-400">
                          히어로 미디어가 없습니다.
                        </div>
                      ) : heroMediaType === "image" ? (
                        <>
                          <img
                            src={heroPreviewImageUrl}
                            alt="히어로 이미지 미리보기"
                            className="h-full w-full object-cover"
                          />
                          {heroImageUrls.length > 1 && (
                            <div className="absolute bottom-3 left-3 rounded bg-black/70 px-2 py-1 text-xs font-medium text-white">
                              {heroImageUrls.length}장 순환
                            </div>
                          )}
                        </>
                      ) : (
                        <video
                          src={heroMediaUrl}
                          poster={heroPosterUrl || undefined}
                          controls
                          muted
                          playsInline
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                  </div>

                  <div className="rounded-lg border bg-white p-5">
                    <div className="mb-5">
                      <h2 className="text-lg font-bold">히어로 섹션</h2>
                      <p className="mt-1 text-sm text-gray-500">
                        홈 첫 화면에 들어갈 영상 또는 사진을 업로드합니다.
                      </p>
                    </div>

                    <div className="space-y-5">
                      <div className="space-y-2">
                        <Label>미디어 타입</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            type="button"
                            variant={heroMediaType === "video" ? "default" : "outline"}
                            onClick={() => setHeroMediaType("video")}
                          >
                            <Video size={14} />
                            영상
                          </Button>
                          <Button
                            type="button"
                            variant={heroMediaType === "image" ? "default" : "outline"}
                            onClick={() => setHeroMediaType("image")}
                          >
                            <ImageIcon size={14} />
                            사진
                          </Button>
                        </div>
                      </div>

                      {heroMediaType === "image" ? (
                        <div className="space-y-2">
                          <Label>이미지 URL 목록</Label>
                          <Textarea
                            value={heroImageUrlsText}
                            onChange={(e) => setHeroImageUrlsText(e.target.value)}
                            placeholder="이미지 URL을 줄마다 하나씩 입력하세요"
                            className="min-h-28"
                          />
                          <p className="text-xs text-gray-500">
                            여러 장을 입력하면 홈 히어로에서 1.5초 간격으로 전환됩니다.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Label>미디어 URL</Label>
                          <Input
                            value={heroMediaUrl}
                            onChange={(e) => setHeroMediaUrl(e.target.value)}
                            placeholder="업로드하거나 URL을 입력하세요"
                          />
                        </div>
                      )}

                      {heroMediaType === "video" && (
                        <div className="space-y-2">
                          <Label>영상 포스터 이미지 URL (선택)</Label>
                          <Input
                            value={heroPosterUrl}
                            onChange={(e) => setHeroPosterUrl(e.target.value)}
                            placeholder="영상 로딩 전 보여줄 이미지 URL"
                          />
                        </div>
                      )}

                      <Button variant="outline" className="relative w-full" disabled={uploading}>
                        <Upload size={14} />
                        {uploading
                          ? "업로드 중..."
                          : heroMediaType === "image"
                            ? "사진 여러 장 업로드"
                            : "영상 업로드"}
                        <input
                          type="file"
                          accept={heroMediaType === "image" ? "image/*" : "video/*"}
                          multiple={heroMediaType === "image"}
                          onChange={handleHeroFileUpload}
                          className="absolute inset-0 cursor-pointer opacity-0"
                        />
                      </Button>
                      <p className="text-xs text-gray-500">
                        사진은 여러 장을 한 번에 선택할 수 있고, 입력된 순서대로 1.5초마다 전환됩니다.
                        영상은 최대 {HERO_VIDEO_MAX_LABEL}까지 업로드할 수 있습니다.
                      </p>

                      {heroMediaType === "image" && heroImageUrls.length > 0 && (
                        <div className="space-y-2">
                          <Label>전환 순서</Label>
                          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                            {heroImageUrls.map((url, index) => (
                              <div key={`${url}-${index}`} className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-3 rounded-md border p-2">
                                <img
                                  src={url}
                                  alt=""
                                  aria-hidden="true"
                                  className="h-14 w-16 rounded object-cover"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-gray-600">{index + 1}번째</p>
                                  <p className="truncate text-xs text-gray-500">{url}</p>
                                </div>
                                <div className="flex gap-1">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    aria-label={`${index + 1}번째 이미지 위로 이동`}
                                    disabled={index === 0}
                                    onClick={() => updateHeroImageOrder(index, index - 1)}
                                  >
                                    <ArrowUp size={14} />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    aria-label={`${index + 1}번째 이미지 아래로 이동`}
                                    disabled={index === heroImageUrls.length - 1}
                                    onClick={() => updateHeroImageOrder(index, index + 1)}
                                  >
                                    <ArrowDown size={14} />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    aria-label={`${index + 1}번째 이미지 삭제`}
                                    onClick={() => removeHeroImageUrl(index)}
                                  >
                                    <X size={14} />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <Button
                        className="w-full"
                        onClick={handleHeroSave}
                        disabled={heroSaving || !canSaveHero}
                      >
                        <Save size={14} />
                        {heroSaving ? "저장 중..." : "히어로 저장"}
                      </Button>
                    </div>
                  </div>
                </div>
              )
            ) : loading ? (
              <LoadingState message="갤러리를 불러오는 중..." />
            ) : error ? (
              <ErrorState message={error} onRetry={() => void load(activeTab)} />
            ) : images.length === 0 ? (
              <div
                className="text-center py-12 text-gray-400"
                data-testid="admin-gallery-empty"
              >
                등록된 이미지가 없습니다.
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="group relative bg-white rounded-lg border overflow-hidden"
                    data-testid="admin-gallery-card"
                  >
                    <img
                      src={img.image_url}
                      alt={img.alt_text ?? ""}
                      className="w-full h-40 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <Button
                        variant="destructive"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid="admin-gallery-delete-button"
                        onClick={() => openDelete(img.id)}
                      >
                        <Trash2 size={14} />
                        삭제
                      </Button>
                    </div>
                    {img.alt_text && (
                      <div className="px-2 py-1.5 text-xs text-gray-500 truncate">{img.alt_text}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Add Image Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>이미지 추가 ({activeSection?.label})</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>이미지</Label>
              {imageUrl && (
                <img src={imageUrl} alt="preview" className="w-full h-40 object-cover rounded-lg" />
              )}
              <div className="flex gap-2">
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="이미지 URL 또는 업로드"
                  className="flex-1"
                />
                <Button variant="outline" className="relative" disabled={uploading}>
                  <Upload size={14} />
                  {uploading ? "..." : "업로드"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>설명 (선택)</Label>
              <Input value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="이미지 설명" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>취소</Button>
            <Button onClick={handleAdd} disabled={saving || !imageUrl.trim()}>
              {saving ? "저장 중..." : "추가"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && closeDeleteDialog()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>이미지 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              이 이미지를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
            {deleteError && <p className="text-sm text-red-600 mt-2">{deleteError}</p>}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-50"
            >
              {deleting ? "삭제 중..." : "삭제"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
