'use client';

import { useState, useEffect, useCallback } from 'react';
import PageHeader from '@/components/PageHeader';
import SaveButton from '@/components/SaveButton';
import Toast from '@/components/Toast';

interface ReviewItem { initial: string; name: string; badge?: string; text: string }
interface SiteData { reviews: ReviewItem[]; [key: string]: unknown }

export default function ReviewsPage() {
  const [data, setData] = useState<SiteData | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetch('/api/content?file=data.json')
      .then((r) => r.json())
      .then((res: { data: SiteData }) => setData(res.data));
  }, []);

  const save = useCallback(async () => {
    if (!data) return;
    setSaving(true);
    const res = await fetch('/api/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file: 'data.json', content: data, section: 'Reviews' }),
    });
    const result = await res.json() as { ok?: boolean; error?: string };
    setSaving(false);
    setToast(result.ok
      ? { message: 'Reviews saved! Publishing now...', type: 'success' }
      : { message: result.error ?? 'Failed to save', type: 'error' }
    );
  }, [data]);

  function updateReview(index: number, field: keyof ReviewItem, value: string) {
    if (!data) return;
    const updated = [...data.reviews];
    updated[index] = { ...updated[index], [field]: value };
    setData({ ...data, reviews: updated });
  }

  function addReview() {
    if (!data) return;
    setData({ ...data, reviews: [...data.reviews, { initial: '', name: '', text: '' }] });
  }

  function removeReview(index: number) {
    if (!data) return;
    setData({ ...data, reviews: data.reviews.filter((_, i) => i !== index) });
  }

  if (!data) return <div className="text-muted text-sm">Loading...</div>;

  return (
    <div>
      <div className="flex items-start justify-between mb-8 pb-6 border-b border-border">
        <PageHeader title="Reviews" description="Manage customer reviews shown on the site" />
        <SaveButton saving={saving} onClick={save} />
      </div>

      <div className="space-y-4">
        <div className="flex justify-end">
          <button onClick={addReview} className="text-accent text-sm hover:underline">+ Add review</button>
        </div>

        {data.reviews.map((item, i) => (
          <section key={i} className="bg-card border border-border rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs text-muted uppercase tracking-wider">Review {i + 1}</span>
              <button onClick={() => removeReview(i)} className="text-danger text-xs hover:underline">Remove</button>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <label>Initial (letter)</label>
                <input value={item.initial} maxLength={1} onChange={(e) => updateReview(i, 'initial', e.target.value)} />
              </div>
              <div>
                <label>Name</label>
                <input value={item.name} onChange={(e) => updateReview(i, 'name', e.target.value)} />
              </div>
              <div>
                <label>Badge (optional)</label>
                <input value={item.badge ?? ''} onChange={(e) => updateReview(i, 'badge', e.target.value)} placeholder="e.g. Local Guide" />
              </div>
            </div>
            <div>
              <label>Review Text</label>
              <textarea rows={3} value={item.text} onChange={(e) => updateReview(i, 'text', e.target.value)} />
            </div>
          </section>
        ))}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
