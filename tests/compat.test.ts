import { describe, expect, it } from "vitest";
import { evaluateCompat, type CompatInput } from "@/lib/compat";

const base: CompatInput = { os: "macos", cpu: "apple-silicon", ramGb: 16, freeDiskGb: 20, nvidiaGpu: false, aiMode: "local" };

describe("evaluateCompat", () => {
  it("Apple Silicon 16 GB local → ready", () => {
    expect(evaluateCompat(base).verdict).toBe("ready");
  });
  it("8 GB local → not recommended, suggests cloud", () => {
    const r = evaluateCompat({ ...base, ramGb: 8 });
    expect(r.verdict).toBe("not-recommended");
    expect(r.checks.find((c) => c.id === "ram")?.code).toBe("ram.lowLocalTryCloud");
  });
  it("8 GB cloud → ready", () => {
    expect(evaluateCompat({ ...base, ramGb: 8, aiMode: "cloud" }).verdict).toBe("ready");
  });
  it("Intel Mac → limited", () => {
    expect(evaluateCompat({ ...base, cpu: "intel-mac" }).verdict).toBe("limited");
  });
  it("Windows without NVIDIA in local mode → limited", () => {
    expect(evaluateCompat({ ...base, os: "windows", cpu: "x64" }).verdict).toBe("limited");
    expect(evaluateCompat({ ...base, os: "windows", cpu: "x64", nvidiaGpu: true }).verdict).toBe("ready");
  });
  it("low disk → not recommended", () => {
    expect(evaluateCompat({ ...base, freeDiskGb: 5 }).verdict).toBe("not-recommended");
  });
  it("Linux → unsupported", () => {
    expect(evaluateCompat({ ...base, os: "other", cpu: "x64" }).verdict).toBe("unsupported");
  });
});
