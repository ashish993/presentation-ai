// Simple in-memory DB used for demo / MVP.
// Everything is ephemeral and cleared on refresh.

type AnyObj = Record<string, any>;
const store: {
  baseDocument: AnyObj[];
  favorites?: AnyObj[];
  generatedImages?: AnyObj[];
  customThemes?: AnyObj[];
} = { baseDocument: [] };

function makeId() {
  return `mock-${Math.random().toString(36).slice(2, 9)}`;
}

export const db = {
  baseDocument: {
    async findUnique(args: any) {
      const where = args?.where;
      if (!where?.id) return null;
      const r = store.baseDocument.find((d) => d.id === where.id) ?? null;
      return r ? JSON.parse(JSON.stringify(r)) : null;
    },

    async findMany(query: any = {}) {
      let items = [...store.baseDocument];
      const where = query.where;
      if (where) {
        if (where.userId) items = items.filter((i) => i.userId === where.userId);
        if (where.type) items = items.filter((i) => i.type === where.type || i.documentType === where.type);
        if (where.isPublic !== undefined) items = items.filter((i) => i.isPublic === where.isPublic);
        if (where.OR) {
          items = items.filter((i) =>
            where.OR.some((clause: any) => Object.keys(clause).every((k) => i[k] === clause[k]))
          );
        }
      }
      if (typeof query.skip === "number") items = items.slice(query.skip);
      if (typeof query.take === "number") items = items.slice(0, query.take);
      return JSON.parse(JSON.stringify(items));
    },

    async create(args: any) {
      const data: AnyObj = args?.data ?? {};
      const id = data.id ?? makeId();
      const createdBase: AnyObj = {
        id,
        type: data.type ?? data.documentType ?? "PRESENTATION",
        documentType: data.documentType ?? data.type ?? "presentation",
        title: data.title ?? "Untitled",
        userId: data.userId,
        isPublic: data.isPublic ?? false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (data.presentation?.create) {
        createdBase.presentation = {
          id: makeId(),
          content: data.presentation.create.content ?? null,
          theme: data.presentation.create.theme ?? null,
          imageModel: data.presentation.create.imageModel ?? null,
          presentationStyle: data.presentation.create.presentationStyle ?? null,
          language: data.presentation.create.language ?? null,
          outline: data.presentation.create.outline ?? null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }

      store.baseDocument.push(createdBase);
      return JSON.parse(JSON.stringify(createdBase));
    },

    async update(args: any) {
      const where = args?.where ?? {};
      const data: AnyObj = args?.data ?? {};
  const idx = store.baseDocument.findIndex((d) => d.id === where.id);
  if (idx === -1) throw new Error("Not found");
  const existing = store.baseDocument[idx]!;
      if (data.presentation?.update) {
        existing.presentation = { ...(existing.presentation ?? {}), ...data.presentation.update, updatedAt: new Date() };
        const { presentation, ...rest } = data;
        store.baseDocument[idx] = { ...existing, ...rest, updatedAt: new Date() };
      } else {
        store.baseDocument[idx] = { ...existing, ...data, updatedAt: new Date() };
      }
      return JSON.parse(JSON.stringify(store.baseDocument[idx]));
    },

    async deleteMany({ where }: { where?: any } = {}) {
      const before = store.baseDocument.length;
      if (where?.id?.in) {
        const ids = where.id.in;
        store.baseDocument = store.baseDocument.filter((d) => !ids.includes(d.id));
      } else if (where?.userId) {
        store.baseDocument = store.baseDocument.filter((d) => d.userId !== where.userId);
      } else {
        store.baseDocument = [];
      }
      return { count: before - store.baseDocument.length };
    },

    async count({ where }: { where?: any } = {}) {
      if (!where) return store.baseDocument.length;
      let items = [...store.baseDocument];
      if (where.type) items = items.filter((i) => i.type === where.type || i.documentType === where.type);
      if (where.userId) items = items.filter((i) => i.userId === where.userId);
      if (where.OR) {
        items = items.filter((i) => where.OR.some((clause: any) => Object.keys(clause).every((k) => i[k] === clause[k])));
      }
      return items.length;
    },
  },

  // presentation model helpers (used for updating theme via db.presentation.update)
  presentation: {
    async update({ where, data }: { where: { id: string }; data: AnyObj }) {
      // find baseDocument containing presentation with given id
  const idx = store.baseDocument.findIndex((d) => d.id === where.id || (d.presentation && d.presentation.id === where.id));
  if (idx === -1) throw new Error("Not found");
  const existing = store.baseDocument[idx]!;
      existing.presentation = { ...(existing.presentation ?? {}), ...data, updatedAt: new Date() };
      store.baseDocument[idx] = { ...existing, updatedAt: new Date() };
      return JSON.parse(JSON.stringify(existing.presentation));
    },
  },

  // Favorites
  favoriteDocument: {
    async findFirst({ where }: { where?: any }) {
      store.favorites = store.favorites ?? [];
      return store.favorites.find((f: any) => f.documentId === where.documentId && f.userId === where.userId) ?? null;
    },
    async create({ data }: { data: AnyObj }) {
      store.favorites = store.favorites ?? [];
      const fav = { id: makeId(), ...data, createdAt: new Date() };
      store.favorites.push(fav);
      return JSON.parse(JSON.stringify(fav));
    },
    async deleteMany({ where }: { where?: any } = {}) {
      store.favorites = store.favorites ?? [];
      const before = store.favorites.length;
      store.favorites = store.favorites.filter((f: any) => !(f.documentId === where.documentId && f.userId === where.userId));
      return { count: before - store.favorites.length };
    },
  },

  // generatedImage
  generatedImage: {
    async create({ data }: { data: AnyObj }) {
      store.generatedImages = store.generatedImages ?? [];
      const img = { id: makeId(), ...data, createdAt: new Date() };
      store.generatedImages.push(img);
      return JSON.parse(JSON.stringify(img));
    },
  },

  // customTheme
  customTheme: {
    async create(args: any) {
      const data: AnyObj = args?.data ?? {};
      store.customThemes = store.customThemes ?? [];
      const theme = { id: makeId(), ...data, createdAt: new Date(), updatedAt: new Date() };
      store.customThemes.push(theme);
      return JSON.parse(JSON.stringify(theme));
    },
    async findUnique(args: any) {
      const where = args?.where;
      store.customThemes = store.customThemes ?? [];
      return JSON.parse(JSON.stringify(store.customThemes.find((t) => t.id === where?.id) ?? null));
    },
    async update(args: any) {
      const where = args?.where ?? {};
      const data: AnyObj = args?.data ?? {};
      store.customThemes = store.customThemes ?? [];
      const idx = store.customThemes.findIndex((t) => t.id === where.id);
      if (idx === -1) throw new Error("Not found");
      store.customThemes[idx] = { ...store.customThemes[idx], ...data, updatedAt: new Date() };
      return JSON.parse(JSON.stringify(store.customThemes[idx]));
    },
    async delete(args: any) {
      const where = args?.where ?? {};
      store.customThemes = store.customThemes ?? [];
      const before = store.customThemes.length;
      store.customThemes = store.customThemes.filter((t) => t.id !== where.id);
      return JSON.parse(JSON.stringify({ count: before - store.customThemes.length }));
    },
    async findMany(query: any = {}) {
      store.customThemes = store.customThemes ?? [];
      let items = [...store.customThemes];
      const where = query.where;
      if (where) {
        if (where.userId) items = items.filter((i) => i.userId === where.userId);
        if (where.isPublic !== undefined) items = items.filter((i) => i.isPublic === where.isPublic);
      }
      return JSON.parse(JSON.stringify(items));
    },
  },
};
