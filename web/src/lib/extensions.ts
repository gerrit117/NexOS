export type Extension = {
  name: string;
  title: string;
  version: string;
  apiVersion: number;
  state: 'aktiv' | 'deaktiviert' | 'fehler' | 'inkompatibel';
  message: string;
  permissions: { id: string; title: string }[];
};

export type PackageInfo = {
  name: string;
  installed: string;
  candidate: string;
  depends: string;
  update: boolean;
  service?: string;
};

export type Catalog = { apiVersion: number; packages: PackageInfo[]; core: Record<string,string> | null };

export function extensionRows(plugins: Extension[], packages: PackageInfo[]) {
  const installed = new Map(plugins.map(p => [p.name, p]));
  const indexed = new Map(packages.map(p => [p.name, p]));
  const names = new Set([...installed.keys(), ...indexed.keys()]);
  return Array.from(names, name => {
    const plugin = installed.get(name);
    const pkg = indexed.get(name);
    return {
      name, plugin, pkg,
      title: plugin?.title || name,
      installed: !!(plugin || pkg?.installed),
      update: !!pkg?.update,
    };
  }).sort((a,b) => a.title.localeCompare(b.title, 'de'));
}

export const stateLabels = {
  aktiv: 'Aktiv', deaktiviert: 'Deaktiviert', fehler: 'Fehler', inkompatibel: 'Inkompatibel',
};

export const serviceLabels: Record<string,string> = {
  active: 'Läuft', inactive: 'Gestoppt', activating: 'Startet', deactivating: 'Stoppt',
  failed: 'Fehler', reloading: 'Lädt neu',
};
