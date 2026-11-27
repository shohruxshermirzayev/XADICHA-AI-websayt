/**
 * "Kompyuterim tayyormi?" tekshiruvchisi mantig'i.
 * Qiymatlarni foydalanuvchi o'zi tanlaydi — brauzer qurilmani avtomatik tekshirmaydi.
 */
export type Os = "macos" | "windows" | "other";
export type Cpu = "apple-silicon" | "intel-mac" | "x64" | "arm64-windows";
export type AiMode = "local" | "cloud";

export interface CompatInput {
  os: Os;
  cpu: Cpu;
  ramGb: number;
  freeDiskGb: number;
  nvidiaGpu: boolean;
  aiMode: AiMode;
}

export type Verdict = "ready" | "limited" | "not-recommended" | "unsupported";
export type CheckId = "os" | "cpu" | "ram" | "disk" | "gpu";
export type CheckLevel = "ok" | "warn" | "fail";

export interface CompatCheck {
  id: CheckId;
  level: CheckLevel;
  code: string;
}

export interface CompatResult {
  verdict: Verdict;
  checks: CompatCheck[];
}

export const REQUIREMENTS = {
  minRamGbLocal: 16,
  minRamGbCloud: 8,
  diskGbLocal: 10,
  diskGbCloud: 2,
} as const;

export function cpuOptionsFor(os: Os): Cpu[] {
  if (os === "macos") return ["apple-silicon", "intel-mac"];
  if (os === "windows") return ["x64", "arm64-windows"];
  return ["x64"];
}

export function evaluateCompat(input: CompatInput): CompatResult {
  const checks: CompatCheck[] = [];
  const local = input.aiMode === "local";

  if (input.os === "other") {
    checks.push({ id: "os", level: "fail", code: "os.unsupported" });
    return { verdict: "unsupported", checks };
  }
  checks.push({ id: "os", level: "ok", code: `os.${input.os}` });

  if (input.os === "macos") {
    checks.push(
      input.cpu === "apple-silicon"
        ? { id: "cpu", level: "ok", code: "cpu.appleSilicon" }
        : { id: "cpu", level: "warn", code: local ? "cpu.intelMacLocal" : "cpu.intelMacCloud" },
    );
  } else {
    checks.push(
      input.cpu === "arm64-windows"
        ? { id: "cpu", level: "warn", code: "cpu.armWindows" }
        : { id: "cpu", level: "ok", code: "cpu.x64" },
    );
  }

  const minRam = local ? REQUIREMENTS.minRamGbLocal : REQUIREMENTS.minRamGbCloud;
  if (input.ramGb >= minRam) checks.push({ id: "ram", level: "ok", code: local ? "ram.okLocal" : "ram.okCloud" });
  else if (local && input.ramGb >= REQUIREMENTS.minRamGbCloud)
    checks.push({ id: "ram", level: "fail", code: "ram.lowLocalTryCloud" });
  else checks.push({ id: "ram", level: "fail", code: "ram.tooLow" });

  const minDisk = local ? REQUIREMENTS.diskGbLocal : REQUIREMENTS.diskGbCloud;
  checks.push(
    input.freeDiskGb >= minDisk
      ? { id: "disk", level: "ok", code: "disk.ok" }
      : { id: "disk", level: "fail", code: local ? "disk.lowLocal" : "disk.lowCloud" },
  );

  if (local) {
    if (input.os === "windows")
      checks.push(
        input.nvidiaGpu
          ? { id: "gpu", level: "ok", code: "gpu.nvidia" }
          : { id: "gpu", level: "warn", code: "gpu.cpuOnly" },
      );
    else if (input.cpu === "apple-silicon") checks.push({ id: "gpu", level: "ok", code: "gpu.appleGpu" });
  }

  const fails = checks.filter((c) => c.level === "fail");
  const warns = checks.filter((c) => c.level === "warn");
  const verdict: Verdict = fails.length ? "not-recommended" : warns.length ? "limited" : "ready";
  return { verdict, checks };
}
