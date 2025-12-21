export interface FormationContext {
  time: number;
  drift: number;
  vortexCenter: { x: number; z: number };
  shearShift: number;
}

export type FormationFn = (x: number, z: number, ctx: FormationContext) => number;

const clampHeight = (value: number) => Math.max(-48, Math.min(48, value));

const laminarRidges: FormationFn = (x, z, ctx) => {
  const ridgeX = Math.sin(x * 0.015 + ctx.time * 0.8);
  const ridgeZ = Math.sin(z * 0.02 + ctx.time * 0.5);
  return clampHeight((ridgeX + ridgeZ) * 18);
};

const crossSwell: FormationFn = (x, z, ctx) => {
  const angle = 0.2 + Math.sin(ctx.drift * 0.3) * 0.25;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const rotA = x * cos - z * sin;
  const rotB = x * sin + z * cos;
  const swellA = Math.sin(rotA * 0.012 + ctx.time * 0.6);
  const swellB = Math.sin(rotB * 0.014 - ctx.time * 0.45);
  return clampHeight((swellA + swellB) * 14);
};

const vortexBasin: FormationFn = (x, z, ctx) => {
  const dx = x - ctx.vortexCenter.x;
  const dz = z - ctx.vortexCenter.z;
  const dist = Math.sqrt(dx * dx + dz * dz) + 1e-4;
  const swirl = Math.sin(dist * 0.05 - ctx.time * 0.7);
  const falloff = Math.exp(-dist * 0.01);
  return clampHeight(swirl * falloff * 45);
};

const shearFlow: FormationFn = (x, z, ctx) => {
  const current = Math.sin(ctx.time * 0.3 + z * 0.005) * 35;
  return clampHeight(Math.sin((x + current + ctx.shearShift) * 0.018) * 20);
};

const calm: FormationFn = (x: number, z: number, ctx: FormationContext) => {
  const slow = Math.sin(x * 0.005 + ctx.time * 0.2);
  const drift = Math.sin(z * 0.007 - ctx.time * 0.25);
  return clampHeight((slow + drift) * 3);
};

export const formationList: FormationFn[] = [
  laminarRidges,
  crossSwell,
  vortexBasin,
  shearFlow,
  calm,
];

export const formationCount = formationList.length;

export function getFormation(index: number): FormationFn {
  return formationList[index % formationList.length];
}
