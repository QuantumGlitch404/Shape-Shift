"use client";

import { useState } from "react";
import { ArrowRight, Check, Sparkles } from "lucide-react";

const products = [
  {
    name: "Field Notes No. 04",
    category: "Paper goods",
    price: "$18",
    shade: "from-[#d8c6a9] to-[#a98f70]",
  },
  {
    name: "Everyday Carry Tote",
    category: "Accessories",
    price: "$32",
    shade: "from-[#9aa28e] to-[#57634f]",
  },
  {
    name: "Stoneware Cup",
    category: "Home",
    price: "$26",
    shade: "from-[#c7b9a7] to-[#867463]",
  },
];

export function VisualDemo() {
  const [bagItems, setBagItems] = useState<string[]>([]);

  function toggleBagItem(name: string) {
    setBagItems((items) =>
      items.includes(name)
        ? items.filter((item) => item !== name)
        : [...items, name],
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-surface-border bg-[#0A0D0B] shadow-2xl shadow-black/30">
      <div className="flex items-center justify-between border-b border-surface-border px-4 py-3 md:px-6">
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-[#a36b62]" />
          <span className="h-2 w-2 rounded-full bg-[#b7965e]" />
          <span className="h-2 w-2 rounded-full bg-[#778e70]" />
        </div>
        <span className="hidden sm:block font-mono text-[11px] text-text-tertiary">
          fieldandform.example / shop
        </span>
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
            A shop, made a little calmer
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="relative min-h-[300px] overflow-hidden border-b border-surface-border p-5 md:p-7 lg:border-b-0 lg:border-r">
          <div className="mb-5 flex items-center justify-between">
            <span className="font-display text-lg text-[#e7e2d8]">
              field &amp; form
            </span>
            <div className="flex items-center gap-3 text-[10px] text-[#aaa69d]">
              <span>NEW</span>
              <span>SALE</span>
              <span>BAG (4)</span>
            </div>
          </div>
          <div className="flex gap-4">
            <aside className="hidden w-24 shrink-0 space-y-3 border-r border-white/10 pr-3 text-[9px] leading-4 text-[#aaa69d] sm:block">
              <p>FILTER BY</p>
              <p>
                Availability
                <br />
                Colour
                <br />
                Price
                <br />
                Material
              </p>
              <div className="h-14 rounded bg-white/[0.04]" />
              <p>
                Sponsored
                <br />
                Find more picks
              </p>
            </aside>
            <div className="grid flex-1 grid-cols-2 gap-3">
              {products.slice(0, 2).map((product) => (
                <div key={product.name} className="space-y-2">
                  <div
                    className={`h-32 rounded-sm bg-gradient-to-br ${product.shade} opacity-80 md:h-36`}
                  />
                  <p className="text-[9px] text-[#c5beb2]">
                    {product.name}
                  </p>
                  <p className="text-[8px] text-[#8d877f]">
                    {product.price} · Add to bag
                  </p>
                </div>
              ))}
            </div>
          </div>
          <span className="absolute bottom-4 left-5 rounded-full border border-white/10 bg-black/50 px-3 py-1 font-mono text-[9px] uppercase tracking-wider text-text-tertiary">
            Before
          </span>
        </div>

        <div className="hidden items-center justify-center px-4 lg:flex">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
            aria-hidden="true"
          >
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>

        <div className="relative min-h-[300px] overflow-hidden bg-[#121711] p-5 md:p-7">
          <div className="mb-5 flex items-center justify-between">
            <span className="font-display text-lg text-[#f0eee6]">
              field &amp; form
            </span>
            <div className="flex items-center gap-3 text-[10px] text-[#c7cec4]">
              <span>SHOP</span>
              <span>ABOUT</span>
              <span>BAG ({bagItems.length})</span>
            </div>
          </div>
          <div className="mb-4">
            <p className="text-[9px] uppercase tracking-[0.18em] text-emerald-300">
              Thoughtful things, made to last
            </p>
            <p className="font-display mt-2 text-2xl text-[#f0eee6]">
              Objects for the everyday.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 md:gap-3">
            {products.map((product) => (
              <article key={product.name} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={bagItems.includes(product.name)}
                  aria-label={
                    bagItems.includes(product.name)
                      ? `Remove ${product.name} from bag`
                      : `Add ${product.name} to bag`
                  }
                  onClick={() => toggleBagItem(product.name)}
                  className="group w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#121711]"
                >
                  <div
                    className={`h-24 rounded-sm bg-gradient-to-br ${product.shade} md:h-32`}
                  />
                  <span className="mt-2 block truncate text-[9px] text-[#e7e2d8]">
                    {product.name}
                  </span>
                  <span className="mt-1 block text-[9px] text-[#aeb6aa]">
                    {product.category} · {product.price}
                  </span>
                  <span className="mt-2 inline-flex items-center gap-1 text-[9px] text-emerald-300">
                    {bagItems.includes(product.name) ? (
                      <>
                        <Check aria-hidden="true" className="h-3 w-3" />
                        Added to bag
                      </>
                    ) : (
                      "Add to bag"
                    )}
                  </span>
                </button>
              </article>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <div className="flex items-center gap-1.5 font-mono text-[9px] text-emerald-300">
              <Check aria-hidden="true" className="h-3 w-3" /> Your rule, your
              call
            </div>
          </div>
          <span className="absolute bottom-4 left-5 rounded-full border border-emerald-300/20 bg-[#111811]/90 px-3 py-1 font-mono text-[9px] uppercase tracking-wider text-emerald-200">
            After
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-surface-border px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />A small change to
          the page—not a new page to learn.
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-text-tertiary">
          Illustrative interface preview
        </span>
      </div>
    </div>
  );
}
