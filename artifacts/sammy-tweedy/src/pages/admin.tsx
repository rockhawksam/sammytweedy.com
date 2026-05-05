import { useState } from "react";
import {
  useListTourDates,
  useCreateTourDate,
  useUpdateTourDate,
  useDeleteTourDate,
  useListReleases,
  useCreateRelease,
  useUpdateRelease,
  useDeleteRelease,
  useListMerch,
  useCreateMerchItem,
  useUpdateMerchItem,
  useDeleteMerchItem,
  useListPrints,
  useCreatePrint,
  useUpdatePrint,
  useDeletePrint,
  useListPlugins,
  useCreatePlugin,
  useUpdatePlugin,
  useDeletePlugin,
  getListTourDatesQueryKey,
  getListReleasesQueryKey,
  getListMerchQueryKey,
  getListPrintsQueryKey,
  getListPluginsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

// ── helpers ────────────────────────────────────────────────────────────────

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <label className="flex flex-col gap-1 text-sm">
    <span className="font-medium text-neutral-300">{label}</span>
    {children}
  </label>
);

const inputCls =
  "bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/40 transition-colors";

const Btn = ({
  children,
  onClick,
  variant = "primary",
  type = "button",
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger";
  type?: "button" | "submit";
  disabled?: boolean;
}) => {
  const cls =
    variant === "primary"
      ? "bg-white text-black font-semibold hover:bg-neutral-200"
      : variant === "danger"
        ? "border border-red-700 text-red-400 hover:bg-red-900/30"
        : "border border-neutral-700 text-neutral-300 hover:bg-neutral-800";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${cls} px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-40`}
    >
      {children}
    </button>
  );
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="mb-12">
    <h2 className="text-2xl font-bold italic font-serif mb-6 pb-3 border-b border-neutral-800">
      {title}
    </h2>
    {children}
  </div>
);

const Row = ({
  children,
  onDelete,
}: {
  children: React.ReactNode;
  onDelete: () => void;
}) => (
  <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-neutral-900 border border-neutral-800 mb-3">
    <div className="flex-1 flex flex-col sm:flex-row sm:flex-wrap gap-3">
      {children}
    </div>
    <Btn variant="danger" onClick={onDelete}>
      Delete
    </Btn>
  </div>
);

// ── Tour Dates ─────────────────────────────────────────────────────────────

function TourDatesSection() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useListTourDates();
  const create = useCreateTourDate({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListTourDatesQueryKey() }),
    },
  });
  const update = useUpdateTourDate({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListTourDatesQueryKey() }),
    },
  });
  const remove = useDeleteTourDate({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListTourDatesQueryKey() }),
    },
  });

  const blank = { date: "", venue: "", city: "", ticketUrl: "", isSoldOut: false };
  const [form, setForm] = useState(blank);

  const handleAdd = () => {
    if (!form.date || !form.venue || !form.city) return;
    create.mutate({
      data: { ...form, ticketUrl: form.ticketUrl || null },
    });
    setForm(blank);
  };

  return (
    <Section title="Tour Dates">
      {isLoading ? (
        <p className="text-neutral-500">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-neutral-500 italic mb-4">No tour dates yet.</p>
      ) : (
        items.map((item) => (
          <TourDateRow
            key={item.id}
            item={item}
            onDelete={() => remove.mutate({ id: item.id })}
            onUpdate={(data) => update.mutate({ id: item.id, data })}
          />
        ))
      )}

      <div className="mt-6 p-4 rounded-xl border border-dashed border-neutral-700 bg-neutral-900/50">
        <p className="text-xs uppercase tracking-widest text-neutral-500 mb-4">Add new date</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
          <Field label="Date *">
            <input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <Field label="Venue *">
            <input className={inputCls} placeholder="e.g. Empty Bottle" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
          </Field>
          <Field label="City *">
            <input className={inputCls} placeholder="e.g. Chicago, IL" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </Field>
          <Field label="Ticket URL">
            <input className={inputCls} placeholder="https://…" value={form.ticketUrl} onChange={(e) => setForm({ ...form, ticketUrl: e.target.value })} />
          </Field>
          <Field label="Sold out?">
            <div className="flex items-center gap-2 mt-1">
              <input type="checkbox" id="sold-add" checked={form.isSoldOut} onChange={(e) => setForm({ ...form, isSoldOut: e.target.checked })} className="w-4 h-4" />
              <label htmlFor="sold-add" className="text-neutral-300">Mark as sold out</label>
            </div>
          </Field>
        </div>
        <Btn onClick={handleAdd} disabled={create.isPending}>Add Tour Date</Btn>
      </div>
    </Section>
  );
}

function TourDateRow({ item, onDelete, onUpdate }: { item: any; onDelete: () => void; onUpdate: (d: any) => void }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ date: item.date, venue: item.venue, city: item.city, ticketUrl: item.ticketUrl || "", isSoldOut: item.isSoldOut });

  if (!editing) {
    return (
      <Row onDelete={onDelete}>
        <span className="font-medium text-white">{item.date}</span>
        <span className="text-neutral-300">{item.venue}</span>
        <span className="text-neutral-400">{item.city}</span>
        {item.isSoldOut && <span className="text-xs bg-red-900/40 text-red-400 px-2 py-0.5 rounded">Sold out</span>}
        <Btn variant="ghost" onClick={() => setEditing(true)}>Edit</Btn>
      </Row>
    );
  }
  return (
    <div className="p-4 rounded-xl bg-neutral-900 border border-white/20 mb-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
        <Field label="Date"><input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
        <Field label="Venue"><input className={inputCls} value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} /></Field>
        <Field label="City"><input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
        <Field label="Ticket URL"><input className={inputCls} value={form.ticketUrl} onChange={(e) => setForm({ ...form, ticketUrl: e.target.value })} /></Field>
        <Field label="Sold out?">
          <div className="flex items-center gap-2 mt-1">
            <input type="checkbox" checked={form.isSoldOut} onChange={(e) => setForm({ ...form, isSoldOut: e.target.checked })} className="w-4 h-4" />
            <span className="text-neutral-300">Mark as sold out</span>
          </div>
        </Field>
      </div>
      <div className="flex gap-2">
        <Btn onClick={() => { onUpdate({ ...form, ticketUrl: form.ticketUrl || null }); setEditing(false); }}>Save</Btn>
        <Btn variant="ghost" onClick={() => setEditing(false)}>Cancel</Btn>
      </div>
    </div>
  );
}

// ── Releases ───────────────────────────────────────────────────────────────

function ReleasesSection() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useListReleases();
  const create = useCreateRelease({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListReleasesQueryKey() }) } });
  const update = useUpdateRelease({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListReleasesQueryKey() }) } });
  const remove = useDeleteRelease({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListReleasesQueryKey() }) } });

  const blank = { title: "", type: "album", releaseDate: "", description: "", coverImageUrl: "", spotifyUrl: "", appleMusicUrl: "", bandcampUrl: "" };
  const [form, setForm] = useState(blank);

  const nullify = (v: string) => v || null;

  const handleAdd = () => {
    if (!form.title || !form.releaseDate) return;
    create.mutate({ data: { ...form, description: nullify(form.description), coverImageUrl: nullify(form.coverImageUrl), spotifyUrl: nullify(form.spotifyUrl), appleMusicUrl: nullify(form.appleMusicUrl), bandcampUrl: nullify(form.bandcampUrl) } });
    setForm(blank);
  };

  return (
    <Section title="Releases">
      {isLoading ? <p className="text-neutral-500">Loading…</p> : items.length === 0 ? <p className="text-neutral-500 italic mb-4">No releases yet.</p> : items.map((item) => (
        <ReleaseRow key={item.id} item={item} onDelete={() => remove.mutate({ id: item.id })} onUpdate={(data) => update.mutate({ id: item.id, data })} />
      ))}
      <div className="mt-6 p-4 rounded-xl border border-dashed border-neutral-700 bg-neutral-900/50">
        <p className="text-xs uppercase tracking-widest text-neutral-500 mb-4">Add new release</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
          <Field label="Title *"><input className={inputCls} placeholder="Album/single name" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Type *">
            <select className={inputCls} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="album">Album</option>
              <option value="single">Single</option>
              <option value="ep">EP</option>
              <option value="video">Video</option>
            </select>
          </Field>
          <Field label="Release Date *"><input type="date" className={inputCls} value={form.releaseDate} onChange={(e) => setForm({ ...form, releaseDate: e.target.value })} /></Field>
          <Field label="Description"><input className={inputCls} placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <Field label="Cover Image URL"><input className={inputCls} placeholder="https://…" value={form.coverImageUrl} onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })} /></Field>
          <Field label="Spotify URL"><input className={inputCls} placeholder="https://open.spotify.com/…" value={form.spotifyUrl} onChange={(e) => setForm({ ...form, spotifyUrl: e.target.value })} /></Field>
          <Field label="Apple Music URL"><input className={inputCls} placeholder="https://music.apple.com/…" value={form.appleMusicUrl} onChange={(e) => setForm({ ...form, appleMusicUrl: e.target.value })} /></Field>
          <Field label="Bandcamp URL"><input className={inputCls} placeholder="https://…bandcamp.com/…" value={form.bandcampUrl} onChange={(e) => setForm({ ...form, bandcampUrl: e.target.value })} /></Field>
        </div>
        <Btn onClick={handleAdd} disabled={create.isPending}>Add Release</Btn>
      </div>
    </Section>
  );
}

function ReleaseRow({ item, onDelete, onUpdate }: { item: any; onDelete: () => void; onUpdate: (d: any) => void }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ title: item.title, type: item.type, releaseDate: item.releaseDate, description: item.description || "", coverImageUrl: item.coverImageUrl || "", spotifyUrl: item.spotifyUrl || "", appleMusicUrl: item.appleMusicUrl || "", bandcampUrl: item.bandcampUrl || "" });
  const nullify = (v: string) => v || null;
  if (!editing) return (
    <Row onDelete={onDelete}>
      <span className="font-medium text-white">{item.title}</span>
      <span className="text-xs bg-neutral-800 px-2 py-0.5 rounded text-neutral-400 uppercase">{item.type}</span>
      <span className="text-neutral-400">{item.releaseDate}</span>
      <Btn variant="ghost" onClick={() => setEditing(true)}>Edit</Btn>
    </Row>
  );
  return (
    <div className="p-4 rounded-xl bg-neutral-900 border border-white/20 mb-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
        <Field label="Title"><input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
        <Field label="Type"><select className={inputCls} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="album">Album</option><option value="single">Single</option><option value="ep">EP</option><option value="video">Video</option></select></Field>
        <Field label="Release Date"><input type="date" className={inputCls} value={form.releaseDate} onChange={(e) => setForm({ ...form, releaseDate: e.target.value })} /></Field>
        <Field label="Description"><input className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        <Field label="Cover Image URL"><input className={inputCls} value={form.coverImageUrl} onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })} /></Field>
        <Field label="Spotify URL"><input className={inputCls} value={form.spotifyUrl} onChange={(e) => setForm({ ...form, spotifyUrl: e.target.value })} /></Field>
        <Field label="Apple Music URL"><input className={inputCls} value={form.appleMusicUrl} onChange={(e) => setForm({ ...form, appleMusicUrl: e.target.value })} /></Field>
        <Field label="Bandcamp URL"><input className={inputCls} value={form.bandcampUrl} onChange={(e) => setForm({ ...form, bandcampUrl: e.target.value })} /></Field>
      </div>
      <div className="flex gap-2">
        <Btn onClick={() => { onUpdate({ ...form, description: nullify(form.description), coverImageUrl: nullify(form.coverImageUrl), spotifyUrl: nullify(form.spotifyUrl), appleMusicUrl: nullify(form.appleMusicUrl), bandcampUrl: nullify(form.bandcampUrl) }); setEditing(false); }}>Save</Btn>
        <Btn variant="ghost" onClick={() => setEditing(false)}>Cancel</Btn>
      </div>
    </div>
  );
}

// ── Generic product section factory ───────────────────────────────────────

function MerchSection() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useListMerch();
  const create = useCreateMerchItem({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListMerchQueryKey() }) } });
  const update = useUpdateMerchItem({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListMerchQueryKey() }) } });
  const remove = useDeleteMerchItem({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListMerchQueryKey() }) } });

  const blank = { name: "", description: "", price: "", imageUrl: "", buyUrl: "", category: "", isAvailable: true };
  const [form, setForm] = useState(blank);
  const nullify = (v: string) => v || null;

  const handleAdd = () => {
    if (!form.name || !form.price) return;
    create.mutate({ data: { name: form.name, description: nullify(form.description), price: parseFloat(form.price), imageUrl: nullify(form.imageUrl), buyUrl: nullify(form.buyUrl), category: nullify(form.category), isAvailable: form.isAvailable } });
    setForm(blank);
  };

  return (
    <Section title="Merch">
      {isLoading ? <p className="text-neutral-500">Loading…</p> : items.length === 0 ? <p className="text-neutral-500 italic mb-4">No merch yet.</p> : items.map((item) => (
        <ProductRow key={item.id} item={item} onDelete={() => remove.mutate({ id: item.id })} onUpdate={(data) => update.mutate({ id: item.id, data })} showCategory />
      ))}
      <div className="mt-6 p-4 rounded-xl border border-dashed border-neutral-700 bg-neutral-900/50">
        <p className="text-xs uppercase tracking-widest text-neutral-500 mb-4">Add new item</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
          <Field label="Name *"><input className={inputCls} placeholder="e.g. Logo Tee" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Price * (USD)"><input type="number" step="0.01" className={inputCls} placeholder="e.g. 35.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
          <Field label="Category"><input className={inputCls} placeholder="e.g. clothing" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
          <Field label="Description"><input className={inputCls} placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <Field label="Image URL"><input className={inputCls} placeholder="https://…" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></Field>
          <Field label="Buy URL"><input className={inputCls} placeholder="https://…" value={form.buyUrl} onChange={(e) => setForm({ ...form, buyUrl: e.target.value })} /></Field>
          <Field label="Available?">
            <div className="flex items-center gap-2 mt-1">
              <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} className="w-4 h-4" />
              <span className="text-neutral-300">Mark as available</span>
            </div>
          </Field>
        </div>
        <Btn onClick={handleAdd} disabled={create.isPending}>Add Merch</Btn>
      </div>
    </Section>
  );
}

function PrintsSection() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useListPrints();
  const create = useCreatePrint({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListPrintsQueryKey() }) } });
  const update = useUpdatePrint({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListPrintsQueryKey() }) } });
  const remove = useDeletePrint({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListPrintsQueryKey() }) } });

  const blank = { name: "", description: "", price: "", imageUrl: "", buyUrl: "", sizeOptions: "", isAvailable: true };
  const [form, setForm] = useState(blank);
  const nullify = (v: string) => v || null;

  const handleAdd = () => {
    if (!form.name || !form.price) return;
    create.mutate({ data: { name: form.name, description: nullify(form.description), price: parseFloat(form.price), imageUrl: nullify(form.imageUrl), buyUrl: nullify(form.buyUrl), sizeOptions: nullify(form.sizeOptions), isAvailable: form.isAvailable } });
    setForm(blank);
  };

  return (
    <Section title="Photography Prints">
      {isLoading ? <p className="text-neutral-500">Loading…</p> : items.length === 0 ? <p className="text-neutral-500 italic mb-4">No prints yet.</p> : items.map((item) => (
        <PrintRow key={item.id} item={item} onDelete={() => remove.mutate({ id: item.id })} onUpdate={(data) => update.mutate({ id: item.id, data })} />
      ))}
      <div className="mt-6 p-4 rounded-xl border border-dashed border-neutral-700 bg-neutral-900/50">
        <p className="text-xs uppercase tracking-widest text-neutral-500 mb-4">Add new print</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
          <Field label="Name *"><input className={inputCls} placeholder="e.g. Chicago Rooftops" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Price * (USD)"><input type="number" step="0.01" className={inputCls} placeholder="e.g. 85.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
          <Field label="Description"><input className={inputCls} placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <Field label="Image URL"><input className={inputCls} placeholder="https://…" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></Field>
          <Field label="Buy URL"><input className={inputCls} placeholder="https://…" value={form.buyUrl} onChange={(e) => setForm({ ...form, buyUrl: e.target.value })} /></Field>
          <Field label="Sizes (comma-separated)"><input className={inputCls} placeholder="e.g. 8x10, 11x14, 16x20" value={form.sizeOptions} onChange={(e) => setForm({ ...form, sizeOptions: e.target.value })} /></Field>
          <Field label="Available?">
            <div className="flex items-center gap-2 mt-1">
              <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} className="w-4 h-4" />
              <span className="text-neutral-300">Mark as available</span>
            </div>
          </Field>
        </div>
        <Btn onClick={handleAdd} disabled={create.isPending}>Add Print</Btn>
      </div>
    </Section>
  );
}

function PluginsSection() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useListPlugins();
  const create = useCreatePlugin({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListPluginsQueryKey() }) } });
  const update = useUpdatePlugin({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListPluginsQueryKey() }) } });
  const remove = useDeletePlugin({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListPluginsQueryKey() }) } });

  const blank = { name: "", description: "", price: "", demoUrl: "", buyUrl: "", imageUrl: "", isAvailable: true };
  const [form, setForm] = useState(blank);
  const nullify = (v: string) => v || null;

  const handleAdd = () => {
    if (!form.name) return;
    create.mutate({ data: { name: form.name, description: nullify(form.description), price: form.price ? parseFloat(form.price) : null, demoUrl: nullify(form.demoUrl), buyUrl: nullify(form.buyUrl), imageUrl: nullify(form.imageUrl), isAvailable: form.isAvailable } });
    setForm(blank);
  };

  return (
    <Section title="Audio Plugins">
      {isLoading ? <p className="text-neutral-500">Loading…</p> : items.length === 0 ? <p className="text-neutral-500 italic mb-4">No plugins yet.</p> : items.map((item) => (
        <PluginRow key={item.id} item={item} onDelete={() => remove.mutate({ id: item.id })} onUpdate={(data) => update.mutate({ id: item.id, data })} />
      ))}
      <div className="mt-6 p-4 rounded-xl border border-dashed border-neutral-700 bg-neutral-900/50">
        <p className="text-xs uppercase tracking-widest text-neutral-500 mb-4">Add new plugin</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
          <Field label="Name *"><input className={inputCls} placeholder="e.g. Spectral Delay" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Price (USD, optional)"><input type="number" step="0.01" className={inputCls} placeholder="e.g. 49.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
          <Field label="Description"><input className={inputCls} placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <Field label="Demo URL"><input className={inputCls} placeholder="https://…" value={form.demoUrl} onChange={(e) => setForm({ ...form, demoUrl: e.target.value })} /></Field>
          <Field label="Buy URL"><input className={inputCls} placeholder="https://…" value={form.buyUrl} onChange={(e) => setForm({ ...form, buyUrl: e.target.value })} /></Field>
          <Field label="Image URL"><input className={inputCls} placeholder="https://…" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></Field>
          <Field label="Available?">
            <div className="flex items-center gap-2 mt-1">
              <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} className="w-4 h-4" />
              <span className="text-neutral-300">Mark as available</span>
            </div>
          </Field>
        </div>
        <Btn onClick={handleAdd} disabled={create.isPending}>Add Plugin</Btn>
      </div>
    </Section>
  );
}

// ── Shared product row ─────────────────────────────────────────────────────

function ProductRow({ item, onDelete, onUpdate, showCategory }: { item: any; onDelete: () => void; onUpdate: (d: any) => void; showCategory?: boolean }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: item.name, description: item.description || "", price: String(item.price), imageUrl: item.imageUrl || "", buyUrl: item.buyUrl || "", category: item.category || "", isAvailable: item.isAvailable });
  const nullify = (v: string) => v || null;

  if (!editing) return (
    <Row onDelete={onDelete}>
      <span className="font-medium text-white">{item.name}</span>
      {showCategory && item.category && <span className="text-xs bg-neutral-800 px-2 py-0.5 rounded text-neutral-400">{item.category}</span>}
      <span className="text-neutral-400">${item.price}</span>
      {!item.isAvailable && <span className="text-xs bg-yellow-900/40 text-yellow-400 px-2 py-0.5 rounded">Unavailable</span>}
      <Btn variant="ghost" onClick={() => setEditing(true)}>Edit</Btn>
    </Row>
  );
  return (
    <div className="p-4 rounded-xl bg-neutral-900 border border-white/20 mb-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
        <Field label="Name"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Price (USD)"><input type="number" step="0.01" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
        {showCategory && <Field label="Category"><input className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>}
        <Field label="Description"><input className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        <Field label="Image URL"><input className={inputCls} value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></Field>
        <Field label="Buy URL"><input className={inputCls} value={form.buyUrl} onChange={(e) => setForm({ ...form, buyUrl: e.target.value })} /></Field>
        <Field label="Available?">
          <div className="flex items-center gap-2 mt-1">
            <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} className="w-4 h-4" />
            <span className="text-neutral-300">Mark as available</span>
          </div>
        </Field>
      </div>
      <div className="flex gap-2">
        <Btn onClick={() => { onUpdate({ name: form.name, description: nullify(form.description), price: parseFloat(form.price), imageUrl: nullify(form.imageUrl), buyUrl: nullify(form.buyUrl), category: nullify(form.category), isAvailable: form.isAvailable }); setEditing(false); }}>Save</Btn>
        <Btn variant="ghost" onClick={() => setEditing(false)}>Cancel</Btn>
      </div>
    </div>
  );
}

function PrintRow({ item, onDelete, onUpdate }: { item: any; onDelete: () => void; onUpdate: (d: any) => void }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: item.name, description: item.description || "", price: String(item.price), imageUrl: item.imageUrl || "", buyUrl: item.buyUrl || "", sizeOptions: item.sizeOptions || "", isAvailable: item.isAvailable });
  const nullify = (v: string) => v || null;

  if (!editing) return (
    <Row onDelete={onDelete}>
      <span className="font-medium text-white">{item.name}</span>
      <span className="text-neutral-400">${item.price}</span>
      {!item.isAvailable && <span className="text-xs bg-yellow-900/40 text-yellow-400 px-2 py-0.5 rounded">Unavailable</span>}
      <Btn variant="ghost" onClick={() => setEditing(true)}>Edit</Btn>
    </Row>
  );
  return (
    <div className="p-4 rounded-xl bg-neutral-900 border border-white/20 mb-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
        <Field label="Name"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Price (USD)"><input type="number" step="0.01" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
        <Field label="Description"><input className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        <Field label="Image URL"><input className={inputCls} value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></Field>
        <Field label="Buy URL"><input className={inputCls} value={form.buyUrl} onChange={(e) => setForm({ ...form, buyUrl: e.target.value })} /></Field>
        <Field label="Sizes (comma-separated)"><input className={inputCls} value={form.sizeOptions} onChange={(e) => setForm({ ...form, sizeOptions: e.target.value })} /></Field>
        <Field label="Available?">
          <div className="flex items-center gap-2 mt-1">
            <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} className="w-4 h-4" />
            <span className="text-neutral-300">Mark as available</span>
          </div>
        </Field>
      </div>
      <div className="flex gap-2">
        <Btn onClick={() => { onUpdate({ name: form.name, description: nullify(form.description), price: parseFloat(form.price), imageUrl: nullify(form.imageUrl), buyUrl: nullify(form.buyUrl), sizeOptions: nullify(form.sizeOptions), isAvailable: form.isAvailable }); setEditing(false); }}>Save</Btn>
        <Btn variant="ghost" onClick={() => setEditing(false)}>Cancel</Btn>
      </div>
    </div>
  );
}

function PluginRow({ item, onDelete, onUpdate }: { item: any; onDelete: () => void; onUpdate: (d: any) => void }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: item.name, description: item.description || "", price: item.price != null ? String(item.price) : "", demoUrl: item.demoUrl || "", buyUrl: item.buyUrl || "", imageUrl: item.imageUrl || "", isAvailable: item.isAvailable });
  const nullify = (v: string) => v || null;

  if (!editing) return (
    <Row onDelete={onDelete}>
      <span className="font-medium text-white">{item.name}</span>
      {item.price != null && <span className="text-neutral-400">${item.price}</span>}
      {!item.isAvailable && <span className="text-xs bg-yellow-900/40 text-yellow-400 px-2 py-0.5 rounded">Unavailable</span>}
      <Btn variant="ghost" onClick={() => setEditing(true)}>Edit</Btn>
    </Row>
  );
  return (
    <div className="p-4 rounded-xl bg-neutral-900 border border-white/20 mb-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
        <Field label="Name"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Price (USD, optional)"><input type="number" step="0.01" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
        <Field label="Description"><input className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        <Field label="Demo URL"><input className={inputCls} value={form.demoUrl} onChange={(e) => setForm({ ...form, demoUrl: e.target.value })} /></Field>
        <Field label="Buy URL"><input className={inputCls} value={form.buyUrl} onChange={(e) => setForm({ ...form, buyUrl: e.target.value })} /></Field>
        <Field label="Image URL"><input className={inputCls} value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></Field>
        <Field label="Available?">
          <div className="flex items-center gap-2 mt-1">
            <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} className="w-4 h-4" />
            <span className="text-neutral-300">Mark as available</span>
          </div>
        </Field>
      </div>
      <div className="flex gap-2">
        <Btn onClick={() => { onUpdate({ name: form.name, description: nullify(form.description), price: form.price ? parseFloat(form.price) : null, demoUrl: nullify(form.demoUrl), buyUrl: nullify(form.buyUrl), imageUrl: nullify(form.imageUrl), isAvailable: form.isAvailable }); setEditing(false); }}>Save</Btn>
        <Btn variant="ghost" onClick={() => setEditing(false)}>Cancel</Btn>
      </div>
    </div>
  );
}

// ── Main admin page ────────────────────────────────────────────────────────

const TABS = ["Tour Dates", "Releases", "Merch", "Prints", "Plugins"] as const;
type Tab = (typeof TABS)[number];

export default function Admin() {
  const [tab, setTab] = useState<Tab>("Tour Dates");

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      {/* Header */}
      <header className="border-b border-neutral-800 bg-neutral-900 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <a href="/" className="text-sm text-neutral-500 hover:text-white transition-colors">
              ← Back to site
            </a>
            <h1 className="text-xl font-bold mt-0.5">Site Admin</h1>
          </div>
          <p className="text-xs text-neutral-500 hidden sm:block">
            Changes appear on the public site immediately.
          </p>
        </div>
        {/* Tab bar */}
        <div className="max-w-5xl mx-auto px-6 flex gap-1 overflow-x-auto pb-px">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              data-testid={`tab-${t.toLowerCase().replace(" ", "-")}`}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                tab === t
                  ? "border-white text-white"
                  : "border-transparent text-neutral-500 hover:text-neutral-300"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-6 py-10">
        {tab === "Tour Dates" && <TourDatesSection />}
        {tab === "Releases" && <ReleasesSection />}
        {tab === "Merch" && <MerchSection />}
        {tab === "Prints" && <PrintsSection />}
        {tab === "Plugins" && <PluginsSection />}
      </main>
    </div>
  );
}
