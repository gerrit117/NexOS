// Formen der Antworten des Docker-Plugins (siehe internal/dockerplugin/read.go).
// Listen können als null ankommen, wenn Go eine leere Liste nicht anlegt. Die Oberfläche behandelt null wie [].

export type Port = { ip?: string; privatePort: number; publicPort?: number; type: string };
export type NetworkRef = { name: string; ip?: string };
export type Mount = { type: string; name?: string; source: string; destination: string; mode?: string; rw: boolean };

export type DockerInfo = {
  name: string;
  version: string;
  containers: { total: number; running: number; paused: number; stopped: number };
  images: number;
  storageDriver: string;
  rootDir: string;
};

export type Container = {
  managed?: boolean;
  webUI?: string;
  backup?: boolean;
  original?: string;
  originalPolicy?: string;
  name: string;
  id: string;
  idFull: string;
  image: string;
  state: string;
  status: string;
  ports: Port[] | null;
  networks: NetworkRef[] | null;
  mounts: Mount[] | null;
  created: string;
  restartPolicy?: string;
};

export type Limits = {
  memoryBytes: number;
  cpus: number;
  cpuShares: number;
  pidsLimit: number;
  cpusetCpus?: string;
};

export type ContainerInfo = {
  name: string;
  id: string;
  idFull: string;
  image: string;
  state: string;
  created: string;
  env: string[] | null;
  mounts: Mount[] | null;
  networks: NetworkRef[] | null;
  ports: Port[] | null;
  limits: Limits;
  restartPolicy: string;
  privileged: boolean;
  networkMode: string;
};

export type Stats = {
  id: string;
  cpuPercent: number;
  memoryBytes: number;
  memoryLimitBytes: number;
  memoryPercent: number;
  networkRxBytes: number;
  networkTxBytes: number;
  pids: number;
};

export type Logs = { id: string; tail: number; text: string; truncated: boolean };

export type DockerImage = {
  id: string;
  idFull: string;
  tags: string[] | null;
  sizeBytes: number;
  created: string;
  inUse: boolean;
};

export type DockerNetwork = {
  managed?: boolean;
  name: string;
  id: string;
  idFull: string;
  driver: string;
  subnets: { subnet: string; gateway?: string }[] | null;
  containers: NetworkRef[] | null;
};

export type DockerVolume = {
  name: string;
  driver: string;
  mountpoint: string;
  scope?: string;
  created?: string;
  sizeBytes?: number | null;
};
