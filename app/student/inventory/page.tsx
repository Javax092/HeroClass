import { Backpack, Badge, PawPrint, Shirt } from "lucide-react";
import { RewardUnlockButton } from "@/components/reward-unlock-button";
import { getSession } from "@/lib/auth";
import { getStudentWorkspace } from "@/lib/student-data";

const iconByType = {
  BADGE: Badge,
  SKIN: Shirt,
  MASCOT: PawPrint,
} as const;

export default async function StudentInventoryPage() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const workspace = await getStudentWorkspace(session.userId);

  return (
    <div className="space-y-5">
      <section className="panel-dark quest-grid p-6 text-white">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="tiny-label text-white/42">inventory</div>
            <h1 className="mt-2 font-display text-4xl font-black tracking-[-0.05em]">Loot Locker</h1>
            <p className="mt-2 text-sm text-white/66">Badges, skins e mascotes liberados na jornada.</p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 text-sun">
            <Backpack className="h-7 w-7" />
          </div>
        </div>
      </section>

      {workspace.inventory.equippedItems.length ? (
        <section className="panel p-5">
          <div className="tiny-label">equipado agora</div>
          <div className="mt-4 flex flex-wrap gap-3">
            {workspace.inventory.equippedItems.map((item) => (
              <div key={item.id} className="rounded-full border border-sky/16 bg-sky/10 px-4 py-3 text-sm font-semibold text-white">
                {item.name}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2">
        {workspace.inventory.items.map((item) => {
          const Icon = iconByType[item.type];

          return (
            <article key={item.id} className="panel card-lift p-5">
              <div className="flex items-start justify-between gap-4">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-[0_14px_24px_rgba(7,24,39,.15)]"
                  style={{ backgroundColor: item.color ?? "#071827" }}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-white/8 px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-white/55">
                  {item.rarity.toLowerCase()}
                </span>
              </div>
              <h2 className="mt-4 font-display text-3xl font-black text-white">{item.name}</h2>
              <p className="mt-2 text-sm leading-7 text-white/64">{item.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full border border-sky/16 bg-sky/10 px-3 py-2 text-xs font-bold uppercase tracking-[0.22em] text-sky">
                  {item.type.toLowerCase()}
                </span>
                {item.equipped ? (
                  <span className="rounded-full border border-mint/16 bg-mint/10 px-3 py-2 text-xs font-bold uppercase tracking-[0.22em] text-mint">
                    equipado
                  </span>
                ) : null}
              </div>
            </article>
          );
        })}
      </section>

      <section className="space-y-4">
        <div className="tiny-label">reward shop</div>
        <div className="grid gap-4 sm:grid-cols-2">
          {workspace.inventory.shop.map((item) => {
            const Icon = iconByType[item.type];

            return (
              <article key={item.id} className="panel card-lift p-5">
                <div className="flex items-start justify-between gap-4">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-[0_14px_24px_rgba(7,24,39,.15)]"
                    style={{ backgroundColor: item.color ?? "#071827" }}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-white/8 px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-white/55">
                    {item.coinCost} moedas
                  </span>
                </div>
                <h2 className="mt-4 font-display text-3xl font-black text-white">{item.name}</h2>
                <p className="mt-2 text-sm leading-7 text-white/64">{item.description}</p>
                <div className="mt-4">
                  {item.owned ? (
                    <div className="rounded-full border border-mint/16 bg-mint/10 px-4 py-3 text-center text-sm font-bold text-mint">
                      Já no inventário
                    </div>
                  ) : item.purchasable ? (
                    <RewardUnlockButton rewardId={item.id} coinCost={item.coinCost} />
                  ) : (
                    <div className="rounded-full border border-sun/16 bg-sun/10 px-4 py-3 text-center text-sm font-bold text-sun">
                      Liberado por conquista
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
