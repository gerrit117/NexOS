const Qt = /* @__PURE__ */ Symbol("$state"), xi = /* @__PURE__ */ Symbol("component"), la = /* @__PURE__ */ Symbol("legacy props"), yi = /* @__PURE__ */ Symbol("attributes"), dn = /* @__PURE__ */ Symbol("class"), cn = /* @__PURE__ */ Symbol("style"), vn = /* @__PURE__ */ Symbol("text"), mr = /* @__PURE__ */ Symbol("form reset");
const oa = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), fr = 3, dr = 8, ua = 1, fa = 2, Ni = 4, da = 8, ca = 16, va = 1, Di = "[", Ai = "[!", _n = "[?", Nn = "]", mt = {}, we = /* @__PURE__ */ Symbol("uninitialized"), _a = "http://www.w3.org/1999/xhtml", Fi = !1;
function ha() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function $r(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function pa() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Ea() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let M = !1;
function Ze(e) {
  M = e;
}
let Y;
function Le(e) {
  if (e === null)
    throw $r(), mt;
  return Y = e;
}
function Ir() {
  return Le(/* @__PURE__ */ et(Y));
}
function p(e) {
  if (M) {
    if (/* @__PURE__ */ et(Y) !== null)
      throw $r(), mt;
    Y = e;
  }
}
function ft(e = 1) {
  if (M) {
    for (var t = e, r = Y; t--; )
      r = /** @type {TemplateNode} */
      /* @__PURE__ */ et(r);
    Y = r;
  }
}
function hn(e = !0) {
  for (var t = 0, r = Y; ; ) {
    if (tt(r) === dr) {
      var n = It(r) ?? "";
      if (n === Nn) {
        if (t === 0) return r;
        t -= 1;
      } else (n === Di || n === Ai || // "[?" followed by the serialized error, for failed boundaries
      n.startsWith(_n) || // "[1", "[2", etc. for if blocks
      n[0] === "[" && !isNaN(Number(n.slice(1)))) && (t += 1);
    }
    var i = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ et(r)
    );
    e && Hn(r), r = i;
  }
}
function Dn(e) {
  if (!e || tt(e) !== dr)
    throw $r(), mt;
  return It(e) ?? "";
}
var Lr = Array.isArray, ga = Array.prototype.indexOf, qt = Array.prototype.includes, Mr = Array.from, Rr = Object.keys, ir = Object.defineProperty, ct = Object.getOwnPropertyDescriptor, ma = Object.getOwnPropertyDescriptors, wa = Object.prototype, ba = Array.prototype, Si = Object.getPrototypeOf, ei = Object.isExtensible;
const Ta = () => {
};
function Ra(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Ca() {
  var e, t, r = new Promise((n, i) => {
    e = n, t = i;
  });
  return { promise: r, resolve: e, reject: t };
}
function xa(e) {
  var t = U;
  if (t === null)
    return e;
  if ((t.f & 32768) === 0 && (t.f & 4) === 0)
    throw e;
  Yr(e, t);
}
function Yr(e, t) {
  if (e === mt)
    throw e;
  if (!(t !== null && (t.f & 16384) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & 128) !== 0 && (t.f & 33570816) === 0) {
        if ((t.f & 32768) === 0)
          throw e;
        try {
          t.b.error(e);
          return;
        } catch (r) {
          e = r;
        }
      }
      t = t.parent;
    }
    throw e;
  }
}
function ya(e, t, r) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Na(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Da() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Aa(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Fa() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Sa() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function ki() {
  throw new Error("https://svelte.dev/e/invalid_bundler_config");
}
function ka() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Oa() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function $a() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Ia() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let An = !1, La = !1, Fn = !1, Me = null;
function Cr(e) {
  Me = e;
}
function Sn(e, t = !1, r) {
  Me = {
    p: Me,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      U
    ),
    l: null
  };
}
function kn(e) {
  var t = (
    /** @type {ComponentContext} */
    Me
  ), r = t.e;
  if (r !== null) {
    t.e = null;
    for (var n of r)
      zi(n);
  }
  return e !== void 0 && (t.x = e), t.i = !0, Me = t.p, Oi(e);
}
function Oi(e = {}) {
  return ir(e, xi, { value: !0 }), e;
}
function $i() {
  return !0;
}
let Ft = [];
function Ii() {
  var e = Ft;
  Ft = [], Ra(e);
}
function On(e) {
  if (Ft.length === 0 && !tr) {
    var t = Ft;
    queueMicrotask(() => {
      t === Ft && Ii();
    });
  }
  Ft.push(e);
}
function Ma() {
  for (; Ft.length > 0; )
    Ii();
}
function Li(e) {
  return e === this.v;
}
function Ya(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Mi(e) {
  return !Ya(e, this.v);
}
let Yi = null;
function Ba(e, t, r, n) {
  var i = t.map(Br);
  {
    n(i);
    return;
  }
}
function Pa(e) {
  for (; e.merged !== null; ) e = e.merged;
  return e;
}
const Va = -7169;
function Fe(e, t) {
  e.f = e.f & Va | t;
}
function cr(e) {
  (e.f & 512) !== 0 || e.edges === null ? Fe(e, 1024) : Fe(e, 4096);
}
// @__NO_SIDE_EFFECTS__
function Br(e) {
  var t = 2050;
  return U !== null && (U.f |= 524288), {
    ctx: Me,
    deps: null,
    dv: null,
    edges: null,
    effects: null,
    equals: Li,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      we
    ),
    wv: 0,
    parent: U,
    ac: null
  };
}
const ti = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function wr(e) {
  const t = /* @__PURE__ */ Br(e);
  return Wi(t), t;
}
// @__NO_SIDE_EFFECTS__
function za(e) {
  const t = /* @__PURE__ */ Br(e);
  return t.equals = Mi, t;
}
function Ha(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var r = 0; r < t.length; r += 1)
      ze(
        /** @type {Effect} */
        t[r]
      );
  }
}
function Pr(e) {
  var t = U, r = e.parent;
  if (!ot && r !== null && e.v !== we && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & 24576) !== 0)
    return ha(), cr(e), e.v;
  wt(r);
  try {
    return Ha(e), Qi(e);
  } finally {
    wt(t);
  }
}
function sr(e) {
  var t = (
    /** @type {Derived} */
    e
  );
  if (Pn(t)) {
    var r = be?.records, n = r?.get(t);
    n !== void 0 && Sr(n.deps, n.dv) ? (r.delete(t), rs(t, n)) : Pr(t);
  }
}
function xr(e) {
  var t = (
    /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
    St
  ), r = t.get(e);
  if (r !== void 0 || Ve !== null && (e.f & 512) === 0 && (r = hl(e), r !== void 0))
    return r;
  var n = lr, i = (
    /** @type {Batch} */
    be
  ), s = (
    /** @type {Map<Value, BatchValue>} */
    j.get(e)
  ), a = s ?? e, l = s === void 0 ? (e.f & 67108864) !== 0 : s.assigned, f = (
    /** @type {DerivedRecord | undefined} */
    i.get_record(e)
  );
  return l && !Bn((f ?? e).deps, a.wv) ? r = a : f !== void 0 && Sr(f.deps, f.dv) ? r = f : s === void 0 && !l && e.dv !== null && Sr(e.deps, e.dv) ? r = e : (Pr(e), r = /** @type {DerivedRecord | undefined} */
  i.records?.get(e) ?? e), (e.f & 512) !== 0 ? t.set(e, r) : Ve !== null && pl(e, r, n), r;
}
function Ua(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & 134217728) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = Ta), Vn(t), In(t));
}
function Bi(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && or(t);
}
function yr(e, t) {
  var r = {
    f: 0,
    v: e,
    reactions: null,
    equals: Li,
    rv: 0,
    wv: 0
  };
  return r;
}
// @__NO_SIDE_EFFECTS__
function K(e, t) {
  const r = yr(e);
  return Wi(r), r;
}
// @__NO_SIDE_EFFECTS__
function Pi(e, t = !1, r = !0) {
  const n = yr(e);
  return t || (n.equals = Mi), n;
}
function er(e) {
  P !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!qe || (P.f & 131072) !== 0) && $i() && (P.f & 4325394) !== 0 && (Je === null || !Je.has(e)) && $a();
}
function L(e, t, r = !1) {
  return er(e), dt(e, t, r);
}
function dt(e, t, r = !1) {
  let n = r ? We(t) : t;
  return Nr(e, n, nr);
}
function Ga(e, t) {
  return er(e), Nr(e, t, nr);
}
function Nr(e, t, r = null) {
  var n = e.equals(t) && (e.f & 8388608) === 0, i = j?.get(e);
  if (!n || i !== void 0 && (i.e || !e.equals.call(i, t))) {
    var s = Ke.ensure();
    (e.f & 67110914) === 2050 && Pr(
      /** @type {Derived} */
      e
    ), s.capture(e, t, n, !1, r), U !== null && (U.f & 1024) !== 0 && (U.f & 96) === 0 && (Pe === null ? vl([e]) : Pe.push(e));
  } else ot && Vi(e);
  return t;
}
function Yt(e, t = 1) {
  var r = d(e), n = t === 1 ? r++ : r--;
  return Ga(e, r), n;
}
function ri(e) {
  dt(e, e.v + 1);
}
let pt = null, Mt = null, te = null, hr = null, ie = null;
function pn(e) {
  ie = e;
}
function Dr(e) {
  var t = ie = {
    reverted_values: new Map(ie?.reverted_values),
    derived_cache: /* @__PURE__ */ new Map(),
    parent: ie
  };
  for (const [r, n] of e ?? []) t.reverted_values.set(r, n);
  return t;
}
function Vi(e) {
  for (var t = ie; t !== null; t = t.parent)
    t.reverted_values.delete(e), t.derived_cache.clear();
}
let j = null, St = null, be = null, En = null;
var Xr = /* @__PURE__ */ new Set();
let tr = !1, rr = null, nr = null;
var ni = 0, Dt = null, Qr = 0;
let qa = 1, en = null, ii = 0;
const gn = [], Ar = [];
function Ka(e) {
  for (let t = Ar.length - 1; t >= 0; t--)
    e.wv >= Ar[t] && gn[t].push(e);
}
class Ke {
  id = qa++;
  /** True as soon as `#process` was called */
  started = !1;
  linked = !0;
  /** @type {Batch | null} */
  prev = null;
  /** @type {Batch | null} */
  next = null;
  /** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
  async_deriveds = /* @__PURE__ */ new Map();
  /**
   * The current values (and their versions) of any sources that are updated in this batch,
   * including deriveds that were overridden via assignment — until it commits them (see `#commit`).
   * Its keys are those of `this.previous`, plus the sources this batch gave their first value. `e` says whether
   * the value is an error
   * @type {Map<Value, BatchValue>}
   */
  current = /* @__PURE__ */ new Map();
  /**
   * The values (and their versions) of any sources that are updated in this batch _before_ those updates took place.
   * For a derived, `assigned` says whether its value before was assigned, too (otherwise it was computed).
   * A source that this batch gave its first value (e.g. an async expression that resolved for the first time) has
   * no entry: there's no value from before it, so other views can't undo the write, and teardowns don't revert it.
   * @type {Map<Value, BatchValue>}
   */
  previous = /* @__PURE__ */ new Map();
  /**
   * Results of reactions that belong to this batch rather than to the real world:
   * deriveds evaluated in this batch's view of the world with values that are not the
   * latest ones, and block/async effects that ran while this batch was processed.
   * Effect records become global state when the batch commits (see `promote_record`)
   * @type {Map<Reaction, BatchRecord> | null}
   */
  records = null;
  /**
   * Earlier batches whose changes are part of this batch's view of the world, because
   * they intersect with it (this batch will be merged into them, see `#merge`)
   * @type {Batch[]}
   */
  folded = [];
  /**
   * When the batch is committed (and the DOM is updated), we need to remove old branches
   * and append new ones by calling the functions added inside (if/each/key/etc) blocks.
   * Each callback maps to the writes that apply in the teardowns it causes, if it was added
   * while block effects re-ran eagerly (see `eager_block_writes`)
   * @type {Map<(batch: Batch) => void, Map<Value, BatchValue> | null> | null}
   */
  #e = null;
  /**
   * If a fork is discarded, we need to destroy any effects that are no longer needed
   * (see `#commit_callbacks`)
   * @type {Map<(batch: Batch) => void, Map<Value, BatchValue> | null> | null}
   */
  #r = null;
  /**
   * Async effects that are currently in flight
   * @type {Map<Effect, number>}
   */
  #t = /* @__PURE__ */ new Map();
  /**
   * Effects whose async work settled, waiting to be removed from `#pending`
   * when this batch starts processing (so another batch flushing first doesn't
   * treat this batch's boundary work as rendered before it flushes)
   * @type {Effect[]}
   */
  #i = [];
  /**
   * A deferred that resolves when the batch is committed, used with `settled()`
   * TODO replace with Promise.withResolvers once supported widely enough
   * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
   */
  #s = null;
  /**
   * Effects to (re-)validate when this batch is processed next, and their status (DIRTY or MAYBE_DIRTY):
   * those that were scheduled while it wasn't being processed (see {@link schedule}), and those whose run
   * was deferred because it has pending work (see `#defer_effects`)
   * @type {Map<Effect, number>}
   */
  #a = /* @__PURE__ */ new Map();
  /**
   * Effects that were scheduled in this batch but not yet 'resolved' into the
   * root effects that need to be flushed. Resolving — the upwards traversal that
   * stamps ancestor branches/roots with the pass's `traversal_version` (see `#resolve`) —
   * is deferred until the batch is processed.
   * May contain duplicates — deduplication happens during resolving
   * @type {Effect[]}
   */
  #n = [];
  /**
   * Branches that still exist, but will be destroyed when this batch
   * is committed — we skip over these during `#process`
   * @type {Set<Effect>}
   */
  #l = /* @__PURE__ */ new Set();
  /**
   * Branches that this batch selected (see `unskip_effect`). A branch that is offscreen until
   * it is committed (see `EFFECT_OFFSCREEN`) only exists in the views of the batches that selected it
   * @type {Set<Effect>}
   */
  #u = /* @__PURE__ */ new Set();
  is_fork = !1;
  /**
   * The batch that this one was merged into, if any (see `#merge`). Its async work that is still in flight
   * continues as part of that one
   * @type {Batch | null}
   */
  merged = null;
  /**
   * Batches whose runs this batch aborted. Merge into them before waiting for pending work.
   * Requests belong to this batch because a synchronous derived can abort outside traversal,
   * before an unrelated batch is processed (e.g. a fork being committed).
   * @type {Set<Batch>}
   */
  merge_requests = /* @__PURE__ */ new Set();
  #x = !1;
  #f = !1;
  constructor() {
    Mt === null ? pt = Mt = this : (Mt.next = this, this.prev = Mt), Mt = this;
  }
  #v() {
    return !1;
  }
  /**
   * Whether `effect` is a branch that this batch skips, or that only exists offscreen for other batches
   * @param {Effect} effect
   */
  #d(t) {
    return this.#l.has(t) || (t.f & 33554432) !== 0 && !this.#u.has(t);
  }
  /**
   * Whether `effect` is inside a branch that this batch skips, i.e. doesn't exist in its view of the world
   * @param {Effect} effect
   */
  is_skipped(t) {
    for (var r = (
      /** @type {Effect | null} */
      t
    ); r !== null; r = r.parent)
      if (this.#d(r)) return !0;
    return !1;
  }
  /**
   * Whether async work in `effect` holds up this batch — or, with `root`, the boundary whose content `root` is.
   * It doesn't if the effect is inside a branch that this batch skips (the branch is going to be destroyed),
   * or inside a boundary that is pending (which shows its pending snippet in the meantime).
   * Unlike a skipped branch, the content of a pending boundary does exist in the view of the batch: its
   * effects are still re-validated (see `#revalidate`), they just don't keep the batch from committing
   * @param {Effect} effect
   * @param {Effect | null} [root]
   */
  is_blocked_by(t, r = null) {
    return !1;
  }
  /**
   * Whether `root` (a boundary's `#main_effect`) exists and has no blocking pending async work in this batch's view
   * @param {Effect} root
   */
  is_boundary_ready(t) {
    return !0;
  }
  /**
   * @param {Effect} effect
   */
  skip_effect(t) {
    this.#l.add(t), this.#u.delete(t);
  }
  /**
   * @param {Effect} effect
   */
  unskip_effect(t) {
    (this.#l.delete(t) || !this.#u.has(t) && ((t.f & 33554432) !== 0 || this.folded.some((r) => r.#l.has(t)))) && this.revalidate_branch(t), this.#u.add(t);
  }
  /**
   * Sync mode only (remove once non-async mode is removed)
   */
  get has_skipped_branches() {
    return this.#l.size > 0;
  }
  /**
   * Like `unskip_effect`, for a branch that was just created offscreen while this batch is processed.
   * Its effects ran in this batch's view of the world when they were created, so there's nothing to re-validate
   * TODO can we skip revalidation in `unskip_effect` in more cases, by detecting whether things changed
   * inside a branch while it was skipped?
   * @param {Effect} effect
   */
  unskip_new_effect(t) {
    this.#u.add(t);
  }
  /**
   * @param {Effect} effect
   */
  revalidate_branch(t) {
    for (var r = t.first; r !== null; r = r.next) {
      var n = r.f;
      (n & 24576) === 0 && !this.#d(r) && ((n & 131168) === 0 && r.fn !== null && this.schedule(r, 4096), this.revalidate_branch(r));
    }
  }
  /**
   * Convert the effects that were scheduled in this batch into the root effects
   * that need to be traversed, stamping the path to each effect with `version`
   * (in `wv` on ancestor branches/roots) so that the traversal can find them.
   * Because stamps are scoped to a single traversal pass, skipped, detached,
   * inert, or erroring branches can never leak markers to later passes.
   * @param {number} version
   * @returns {Effect[]}
   */
  #h(t) {
    var r = [];
    for (const a of this.#n)
      if (!((a.f & 24576) !== 0 || (a.f & 6144) === 0)) {
        for (var n = a, i = !1; n.parent !== null; ) {
          n = n.parent;
          var s = n.f;
          if ((s & 96) !== 0) {
            if (n.wv === t) {
              i = !0;
              break;
            }
            n.wv = t;
          }
        }
        i || r.push(n);
      }
    return this.#n = [], r;
  }
  #c() {
    for (var t = this; t !== null; )
      t = t.#w();
  }
  /**
   * Processes this batch and returns the batch that needs to be processed next, if any
   * @returns {Batch | null}
   */
  #w() {
    if (te = hr = this, this.#i.length > 0) {
      for (const C of this.#i) {
        var t = this.#t.get(C) ?? 0;
        t <= 1 ? this.#t.delete(C) : this.#t.set(C, t - 1);
      }
      this.#i.length = 0;
    }
    if (ie?.derived_cache.clear(), this.started = !0, en = this.id, this.#a.size > 0) {
      for (const [C, S] of this.#a) this.#m(C, S);
      this.#a.clear();
    }
    this.activate();
    for (var r = rr = [], n = [], i = nr = [], s = ii + 1; this.#n.length > 0; ) {
      ni++ > 1e3 && (this.#_(), Za());
      var a = ++ii, l = this.#h(a);
      gn.push(l), Ar.push(a);
      try {
        for (let C = 0; C < l.length; C++) {
          var f = l[C];
          (f.f & 16384) === 0 && this.#E(f, r, n, a);
        }
      } catch (C) {
        const S = this.#v();
        if (S)
          this.#o(n), this.#o(r), this.#o(this.#n), this.#o(i);
        else {
          for (const D of this.#n)
            Fe(D, 1024);
          for (const D of i)
            Fe(D, 1024);
        }
        this.#n = [];
        for (const D of l)
          mn(D, 0);
        throw S || this.discard(), C;
      } finally {
        gn.pop(), Ar.pop();
      }
      if (this.#n.length > 0) {
        for (const C of n) this.#n.push(C);
        for (const C of r) this.#n.push(C);
        n.length = 0, r.length = 0;
      }
    }
    if (te = null, i.length > 0) {
      var u = Ke.ensure();
      for (const C of i)
        (C.f & 1024) === 0 && u.schedule(C, 4096);
    }
    if (rr = null, nr = null, this.merge_requests.size > 0) {
      const C = Array.from(this.merge_requests, Pa).filter((S) => S !== this && S.linked && !S.is_fork).sort((S, D) => S.id - D.id);
      if (this.merge_requests.clear(), C.length > 0) {
        this.#o(n), this.#o(r);
        for (var o = this, c = C.length; c--; ) {
          var h = C[c];
          h !== o && (h.#T(o), o = h);
        }
        return o;
      }
    }
    if (this.#v()) {
      this.#o(n), this.#o(r);
      for (const C of this.#l)
        mn(C, s);
      return i.length > 0 ? (
        /** @type {Batch} */
        /** @type {unknown} */
        te
      ) : null;
    }
    const E = this.#b();
    if (E)
      return this.#o(n), this.#o(r), E.#T(this), E;
    this.#C(!0), this.#R(this.#e);
    var T = pr, F = Vt;
    try {
      pr = !0;
      var _ = si(n);
      si(r, _);
    } finally {
      pr = T, Vt = F;
    }
    this.#s?.resolve();
    var k = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      te
    );
    if (this.#t.size === 0 && (this.#n.length === 0 || k !== null) && this.#_(), k !== null && ie !== null)
      for (const [C, S] of ie.reverted_values)
        k.previous.get(C)?.wv !== S.wv && ie.reverted_values.delete(C);
    return k;
  }
  /**
   * Schedule the reactions that (transitively) depend on `sources` for re-validation in this batch.
   * They are marked MAYBE_DIRTY, which means that they are only re-run if the exact versions
   * of their dependencies differ from the ones they last saw (in this batch's view of the world)
   * @param {Iterable<Source>} sources
   */
  #p(t) {
  }
  /**
   * Traverse the effect tree, executing effects or stashing
   * them for later execution as appropriate
   * @param {Effect} root
   * @param {Effect[]} effects
   * @param {Effect[]} render_effects
   * @param {number} version
   */
  #E(t, r, n, i) {
    t.wv = i - 1;
    for (var s = t.first; s !== null; ) {
      var a = s.f, l = (a & 96) !== 0, f = l && s.wv < i, u = f || (a & 139264) !== 0 || this.#d(s);
      if (!u && s.fn !== null) {
        l ? (a & 64) !== 0 && (s.wv = i - 1) : (a & 4) !== 0 ? r.push(s) : Pn(s) && or(s);
        var o = s.first;
        if (o !== null) {
          s = o;
          continue;
        }
      }
      for (; s !== null; ) {
        var c = s.next;
        if (c !== null) {
          s = c;
          break;
        }
        s = s.parent;
      }
    }
  }
  #b() {
    for (var t = this.prev; t !== null; t = t.prev)
      if (!t.is_fork && this.#y(t)) return t;
    return null;
  }
  /** @param {Batch} batch */
  #y(t) {
    for (const r of this.current.keys())
      if (t.current.has(r)) return !0;
    return !1;
  }
  /**
   * Take over the writes of a later batch that depends on this one, because it finished first
   * or aborted one of this batch's runs.
   * Values it produced (async results, deriveds) remain valid; block effects select their
   * branches again for this batch, if needed (their selections are keyed by batch)
   * @param {Batch} batch
   */
  #T(t) {
    for (const n of t.merge_requests) this.merge_requests.add(n);
    t.merge_requests.clear();
    for (const [n, i] of t.current) {
      if (!this.previous.has(n)) {
        const s = t.previous.get(n);
        s && this.previous.set(n, s);
      }
      this.current.set(n, i);
    }
    for (const [n, i] of t.async_deriveds) {
      const s = this.async_deriveds.get(n);
      s && s !== i && i.promise.then(s.resolve, s.reject), this.async_deriveds.set(n, i);
    }
    for (const [n, i] of t.records ?? [])
      (n.f & 16) === 0 && (this.records?.get(n), (this.records ??= /* @__PURE__ */ new Map()).set(n, i), t.records?.delete(n));
    if (t.async_deriveds.clear(), t.#t.size > 0) {
      for (const [n, i] of t.#t)
        this.#t.set(n, (this.#t.get(n) ?? 0) + i);
      t.#t.clear();
    }
    if (t.#i.length > 0) {
      for (const n of t.#i)
        this.#i.push(n);
      t.#i.length = 0;
    }
    if (t.#a.size > 0) {
      for (const [n, i] of t.#a)
        this.#g(n, i);
      t.#a.clear();
    }
    const r = () => t.discard();
    this.oncommit(r), this.ondiscard(r), t.merged = this, t.#_();
  }
  /**
   * Note that `effect` needs to be (re-)validated, without downgrading a DIRTY effect to MAYBE_DIRTY
   * @param {Effect} effect
   * @param {number} status DIRTY or MAYBE_DIRTY
   */
  #g(t, r) {
    (r === 2048 || this.#a.get(t) !== 2048) && this.#a.set(t, r);
  }
  /**
   * @param {Effect[]} effects
   */
  #o(t) {
    for (var r = 0; r < t.length; r += 1) {
      var n = t[r], i = n.f & 6144;
      i !== 0 && (this.#g(n, n.dv === null ? 4096 : i), Fe(n, 1024));
    }
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values (and versions).
   * The source itself is only updated if this is its latest value, i.e. unless this
   * is a fork (whose writes only exist in its own view of the world) or a later batch
   * already wrote to it (e.g. because an async expression resolved in an earlier batch).
   * @param {Value} source
   * @param {any} value
   * @param {boolean} same whether the value equals the real one (it can, if this batch sees another one, see
   * `internal_set`) — in which case the source isn't updated, and the value gets the same version
   * @param {boolean} [error] whether the value is an error (thrown when read, see `runtime.js#get`)
   * @param {Effect[] | null} [updated_during_traversal]
   */
  capture(t, r, n, i = !1, s = null) {
    var a = this.previous.get(t), l = Xa(this, t);
    a === void 0 && (a = l?.previous.get(t), a === void 0 && (t.v !== we || (t.f & 4194306) === 0) && (a = {
      v: t.v,
      wv: t.wv,
      e: (t.f & 8388608) !== 0,
      assigned: (t.f & 67108864) !== 0
    }), a !== void 0 && this.previous.set(t, a)), ot ? Vi(t) : a !== void 0 && (ie?.reverted_values.set(t, a), ie?.derived_cache.clear());
    var f = {
      v: r,
      wv: n ? t.wv : Yn(),
      e: i,
      // a write to a derived is an assignment
      assigned: (t.f & 2) !== 0,
      async: (t.f & 4194304) !== 0
    };
    this.current.set(t, f), pr && (Vt ??= /* @__PURE__ */ new Set()).add(t), j?.set(t, f), n && Mn(), St?.delete(
      /** @type {Derived} */
      t
    ), !this.is_fork && l !== null && l.previous.set(t, f), !this.is_fork && !n && l === null && Qa(t, f), n || (Dt = null, Qr = 0, this.mark(t, 2048, s), Dt = null);
  }
  deactivate() {
    te = hr = j = St = be = null;
  }
  flush() {
    var t = Dr(this.previous);
    try {
      if (this.#c(), Xr.size > 0)
        for (const r of Xr)
          Xr.delete(r), r.linked && !r.#f && r.#c();
    } finally {
      ni = 0, En = null, rr = null, nr = null, ie = t.parent, this.deactivate();
    }
  }
  discard() {
    this.#R(this.#r);
    for (const t of this.async_deriveds.values())
      t.reject(ti);
    this.#_(), this.#s?.resolve();
  }
  #N() {
  }
  /**
   * Make this batch's writes the real world, part of every other batch's view (see `#commit`).
   * If it has pending work it stays linked, coming first from now on (see `#move_to_front`)
   */
  commit_writes() {
  }
  /**
   * @param {Effect} effect
   */
  increment(t) {
  }
  /**
   * @param {Effect} effect
   */
  decrement(t) {
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(t) {
    (this.#e ??= /* @__PURE__ */ new Map()).set(
      t,
      vt?.size ? vt : null
    );
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    (this.#r ??= /* @__PURE__ */ new Map()).set(
      t,
      vt?.size ? vt : null
    );
  }
  /**
   * Runs the commit/discard callbacks.
   * A callback that was added while block effects re-ran eagerly detaches the branches that such a run
   * deselected (see `flush_queued_effects`). The teardowns it causes see the writes that applied in the
   * run's view, like they would have during the run: of the values that the current teardown context
   * reverts, the writes of the effects that ran before the one whose writes caused the run are restored.
   * Callbacks run untracked, because a batch can commit while an effect runs (e.g. one that calls `flushSync`)
   * @param {Map<(batch: Batch) => void, Map<Value, BatchValue> | null> | null} callbacks
   */
  #R(t) {
    t === null || t.size === 0 || (Rl(() => {
      for (const [n, i] of t) {
        if (i === null) {
          n(this);
          continue;
        }
        var r = Dr();
        for (const [s, a] of i)
          r.reverted_values.has(s) && r.reverted_values.set(s, a);
        try {
          n(this);
        } finally {
          ie = r.parent;
        }
      }
    }), t.clear());
  }
  settled() {
    return (this.#s ??= Ca()).promise;
  }
  static ensure() {
    if (te === null) {
      const t = te = new Ke();
      hr === null && !tr && On(() => {
        t.started || t.flush();
      });
    }
    return te;
  }
  /**
   * Make this the current batch, and its view of the world the active one
   */
  activate() {
    te = this, be = this, en !== this.id && (en = null);
    {
      j = St = null;
      return;
    }
  }
  /**
   * The record of `reaction` in this batch's view of the world, i.e. that of this batch
   * or of the (earlier) batches whose changes it includes, if any
   * @param {Reaction} reaction
   * @returns {BatchRecord | undefined}
   */
  get_record(t) {
    for (var r = this.records?.get(t), n = this.folded.length; r === void 0 && n--; )
      r = this.folded[n].records?.get(t);
    return r;
  }
  /**
   * @param {Value} signal
   * @param {number} status should be DIRTY or MAYBE_DIRTY
   * @param {Effect[] | null} [updated_during_traversal]
   * @returns {void}
   */
  mark(t, r, n = null) {
    var i = t.reactions;
    if (i !== null) {
      var s = i.length;
      if (Qr += s, Qr > 1e5 && Dt === null && (Dt = /* @__PURE__ */ new Set()), Dt !== null) {
        if (Dt.has(t)) return;
        Dt.add(t);
      }
      for (var a = 0; a < s; a++) {
        var l = i[a], f = l.f, u = (f & 2048) === 0;
        if ((f & 2) !== 0) {
          u && Fe(l, r);
          var o = (
            /** @type {Derived} */
            l
          );
          St?.delete(o), this.mark(o, 4096, n);
        } else if (u) {
          var c = (
            /** @type {Effect} */
            l
          );
          (f & 16) !== 0 && it !== null && (Fe(c, r), it.add(c)), n !== null ? (Fe(c, r), n.push(c)) : this.schedule(c, r);
        }
      }
    }
  }
  /**
   * Schedule `effect` to be (re-)validated when this batch is processed.
   * @param {Effect} effect
   * @param {number} status DIRTY or MAYBE_DIRTY
   */
  schedule(t, r) {
    if (En = t, hr === this || !this.started && !this.is_fork && t === P) {
      this.#m(t, r);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && be === null) {
      this.#m(t, r);
      return;
    }
    (t.f & 2097152) === 0 && (r = 4096), this.#g(t, r);
  }
  /**
   * @param {Effect} effect
   * @param {number} status
   */
  #m(t, r) {
    (t.f & 2048) === 0 && Fe(t, r), this.#n.push(t);
  }
  /** @param {boolean} commit whether the effects' runs become global state */
  #C(t = !1) {
    var r = this.records;
    if (r !== null) {
      this.records = null;
      for (const [i, s] of r)
        if ((i.f & 16386) === 0) {
          var n = (i.f & 4194304) !== 0 && ui(s) && !ui(i);
          if (t && !n && (rs(i, s), (i.f & 4194304) !== 0))
            for (let a = pt; a !== null; a = a.next)
              a !== this && !a.records?.has(i) && a.async_deriveds.get(
                /** @type {Effect} */
                i
              )?.reject(ti);
          bl(i);
        }
    }
  }
  /**
   * A batch that committed while work inside a pending boundary was in flight stays linked, so that the results
   * arrive in it. Its writes are the real world now, part of every other batch's view, so it comes first from now
   * on: This ensures logic about who sees what values in intersects/merge/etc work correctly.
   */
  #D() {
  }
  #_() {
    if (this.linked) {
      var t = this.prev, r = this.next;
      t === null ? pt = r : t.next = r, r === null ? Mt = t : r.prev = t, this.linked = !1, this.#C();
    }
  }
}
let ja = null;
function Bt(e) {
  return Wa(e);
}
function Wa(e) {
  var t = tr, r = be !== te ? be : null;
  tr = !0;
  try {
    for (var n; ; ) {
      if (Ma(), te === null)
        return (
          /** @type {T} */
          n
        );
      te.flush();
    }
  } finally {
    tr = t, be = r;
  }
}
function Za() {
  try {
    Fa();
  } catch (e) {
    Yr(e, En);
  }
}
var pr = !1, Vt = null;
let it = null, vt = null;
function Ja(e) {
  if ((e.f & 32772) !== 4) return !1;
  for (var t = e.b; t !== null; t = t.parent)
    if (t.is_pending)
      return t.defer_effect(e), !0;
  return !1;
}
function si(e, t = null) {
  var r = e.length;
  if (r === 0) return t;
  for (var n = 0; n < r; ) {
    var i = e[n++];
    if ((i.f & 24576) === 0 && // don't run if already marked for destruction in the next batch
    // (this can happen if an effect writes a value which e.g. makes an if block falsy)
    !te?.is_skipped(i) && !Ja(i) && Pn(i)) {
      it = /* @__PURE__ */ new Set();
      var s = ar;
      if (or(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && Ln(i), it?.size > 0) {
        var a = ie;
        t !== null && Dr(t);
        var l = vt;
        vt = new Map(t);
        try {
          for (const u of it) {
            if ((u.f & 24576) !== 0 || te?.is_skipped(u)) continue;
            const o = [u];
            let c = u.parent;
            for (; c !== null; )
              it.has(c) && (it.delete(c), o.push(c)), c = c.parent;
            for (let h = o.length - 1; h >= 0; h--) {
              const E = o[h];
              (E.f & 24576) !== 0 || te?.is_skipped(E) || or(E);
            }
          }
        } finally {
          vt = l, it?.clear(), ie = a;
        }
      }
      if (ar !== s && te !== null && Vt !== null)
        for (const u of Vt) {
          var f = te.current.get(u);
          f !== void 0 && f.wv > s && (t ??= /* @__PURE__ */ new Map()).set(u, f);
        }
    }
    Vt?.clear();
  }
  return it = null, t;
}
function Xa(e, t) {
  for (var r = e.next; r !== null && (r.is_fork || !r.current.has(t)); )
    r = r.next;
  return r;
}
function Qa(e, t) {
  Mn(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | 8388608 : e.f & -8388609, (e.f & 2) !== 0 && (e.f |= 67108864, cr(
    /** @type {Derived} */
    e
  ));
}
function mn(e, t) {
  if (!(t !== 0 && (e.f & 32) !== 0 && e.wv < t)) {
    Fe(e, 1024);
    for (var r = e.first; r !== null; )
      mn(r, t), r = r.next;
  }
}
function el(e) {
  U === null && (P === null && Aa(), Da()), ot && Na();
}
function tl(e, t) {
  var r = t.last;
  r === null ? t.last = t.first = e : (r.next = e, e.prev = r, t.last = e);
}
function lt(e, t) {
  var r = U;
  r !== null && (r.f & 8192) !== 0 && (e |= 8192);
  var n = {
    ctx: Me,
    deps: null,
    dv: null,
    edges: null,
    nodes: null,
    f: e | 2048 | 512,
    first: null,
    fn: t,
    last: null,
    next: null,
    parent: r,
    b: r && r.b,
    prev: null,
    teardown: null,
    wv: 0,
    ac: null,
    r: Yi
  }, i = n;
  if ((e & 4) !== 0)
    rr !== null ? rr.push(n) : Ke.ensure().schedule(n, 2048);
  else if (t !== null) {
    try {
      or(n);
    } catch (a) {
      throw ze(n), a;
    }
    i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && // either `null`, or a singular child
    (i.f & 524288) === 0 && (i = i.first, (e & 16) !== 0 && (e & 65536) !== 0 && i !== null && (i.f |= 65536));
  }
  if (i !== null && (i.parent = r, r !== null && tl(i, r), P !== null && (P.f & 2) !== 0 && (e & 64) === 0)) {
    var s = (
      /** @type {Derived} */
      P
    );
    (s.effects ??= []).push(i);
  }
  return n;
}
function rl() {
  return P !== null && !qe;
}
function nl(e) {
  const t = lt(8, null);
  return Fe(t, 1024), t.teardown = e, t;
}
function br(e) {
  el();
  var t = (
    /** @type {Effect} */
    U.f
  ), r = !P && (t & 32) !== 0 && Me !== null && !Me.i;
  if (r) {
    var n = (
      /** @type {ComponentContext} */
      Me
    );
    (n.e ??= []).push(e);
  } else
    return zi(e);
}
function zi(e) {
  return lt(4, e);
}
function il(e) {
  Ke.ensure();
  const t = lt(524352, e);
  return () => {
    ze(t);
  };
}
function sl(e) {
  Ke.ensure();
  const t = lt(524352, e);
  return (r = {}) => new Promise((n) => {
    r.outro ? Ut(t, () => {
      ze(t), n(void 0);
    }) : (ze(t), n(void 0));
  });
}
function al(e) {
  return lt(4, e);
}
function ll(e, t = 0) {
  return lt(8 | t, e);
}
function ee(e, t = [], r = [], n = []) {
  Ba(n, t, r, (i) => {
    lt(8, () => {
      e(...i.map(d));
    });
  });
}
function $n(e, t = 0) {
  var r = lt(16 | t, e);
  return r;
}
function Et(e) {
  return lt(524320, e);
}
function Hi(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const r = ot, n = Vr, i = ie, s = P;
    li(!0), Qe(null);
    try {
      t.call(null);
    } catch (a) {
      Yr(a, e.parent);
    } finally {
      li(r, n), pn(i), Qe(s);
    }
  }
}
function In(e, t = !1) {
  var r = e.first;
  for (e.first = e.last = null; r !== null; ) {
    var n = r.next;
    (r.f & 64) !== 0 ? Ui(r) : ze(r, t), r = n;
  }
}
function ol(e) {
  for (var t = e.first; t !== null; ) {
    var r = t.next;
    (t.f & 64) !== 0 ? (Ln(t), Ui(t)) : (t.f & 32) === 0 && ze(t), t = r;
  }
}
function Ui(e) {
  e.parent = e.prev = e.next = null, Ka(e);
}
function ze(e, t = !0) {
  var r = !1;
  (t || (e.f & 262144) !== 0) && e.nodes !== null && e.nodes.end !== null && (ul(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), r = !0), e.f |= 33554432, In(e, t && !r), Vn(e);
  var n = e.nodes && e.nodes.t;
  if (n !== null)
    for (const s of n)
      s.stop();
  Hi(e), e.f ^= 33554432, e.f |= 16384;
  var i = e.parent;
  i !== null && i.first !== null && Ln(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function ul(e, t) {
  for (; e !== null; ) {
    var r = e === t ? null : /* @__PURE__ */ et(e);
    Hn(
      /** @type {ChildNode} */
      e
    ), e = r;
  }
}
function Ln(e) {
  var t = e.parent, r = e.prev, n = e.next;
  r !== null && (r.next = n), n !== null && (n.prev = r), t !== null && (t.first === e && (t.first = n), t.last === e && (t.last = r));
}
function Ut(e, t, r = !0) {
  var n = [];
  e.f |= 256, Gi(e, n, !0);
  var i = () => {
    r && ze(e), t && t();
  }, s = n.length;
  if (s > 0) {
    var a = ie, l = () => {
      if (!--s) {
        var u = ie;
        try {
          a && (a.derived_cache.clear(), pn(a)), i();
        } finally {
          a && pn(u);
        }
      }
    };
    for (var f of n)
      f.out(l);
  } else
    i();
}
function Gi(e, t, r) {
  if ((e.f & 8192) === 0) {
    e.f ^= 8192;
    var n = e.nodes && e.nodes.t;
    if (n !== null)
      for (const l of n)
        (l.is_global || r) && t.push(l);
    for (var i = e.first; i !== null; ) {
      var s = i.next;
      if ((i.f & 64) === 0) {
        var a = (i.f & 65536) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (i.f & 32) !== 0 && (e.f & 16) !== 0;
        Gi(i, t, a ? r : !1);
      }
      i = s;
    }
  }
}
function Fr(e) {
  e.f &= -257, qi(e, !0);
}
function qi(e, t) {
  if ((e.f & 256) === 0 && (e.f & 8192) !== 0) {
    e.f ^= 8192;
    var r = An;
    ((e.f & 1024) === 0 || r) && Ke.ensure().schedule(e, 4096);
    for (var n = e.first; n !== null; ) {
      var i = n.next, s = (n.f & 65536) !== 0 || (n.f & 32) !== 0;
      qi(n, s ? t : !1), n = i;
    }
    var a = e.nodes && e.nodes.t;
    if (a !== null)
      for (const l of a)
        (l.is_global || t) && l.in();
  }
}
function Ki(e, t) {
  if (e.nodes)
    for (var r = e.nodes.start, n = e.nodes.end; r !== null; ) {
      var i = r === n ? null : /* @__PURE__ */ et(r);
      at(t, r), r = i;
    }
}
let ai = !1;
function fl() {
  ai || (ai = !0, $l(
    document,
    "reset",
    (e) => {
      Promise.resolve().then(() => {
        if (!e.defaultPrevented)
          for (
            const t of
            /**@type {HTMLFormElement} */
            e.target.elements
          )
            t[mr]?.();
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function dl(e) {
  var t = P, r = U;
  Qe(null), wt(null);
  try {
    return e();
  } finally {
    Qe(t), wt(r);
  }
}
function cl(e, t, r, n = r) {
  e.addEventListener(t, () => dl(r));
  const i = (
    /** @type {any} */
    e[mr]
  );
  i ? e[mr] = () => {
    i(), n(!0);
  } : e[mr] = () => n(!0), fl();
}
let ot = !1, Vr = 0;
function li(e, t = ar) {
  ot = e, Vr = t;
}
let ji = { v: void 0, wv: 0, e: !1, assigned: !1 }, P = null, qe = !1;
function Qe(e) {
  P = e;
}
let U = null;
function wt(e) {
  U = e;
}
let Je = null;
function Wi(e) {
  P !== null && ((P.f & 2097152) !== 0 || (P.f & 2) !== 0) && (Je ??= /* @__PURE__ */ new Set()).add(e);
}
let se = null, Ie = 0, zt = null, Pe = null;
function vl(e) {
  Pe = e;
}
let ar = 1, kt = 0, Ot = kt;
function oi(e) {
  Ot = e;
}
let Xe = 0, Ve = null, lr = 0;
function Mn() {
  Xe !== 0 && (Ve?.clear(), lr++);
}
function _l() {
  Xe = 0, Ve = null;
}
function hl(e) {
  if (Ve !== null) {
    var t = Ve.get(e);
    if (t && t.entry.wv === t.wv) return t.entry;
  }
}
function pl(e, t, r) {
  Ve !== null && r === lr && Ve.set(e, { entry: t, wv: t.wv });
}
function Yn(e = !1) {
  return e || Mn(), ++ar;
}
function Zi(e) {
  return j === null ? (sr(e), e.wv) : (e.f & 2) !== 0 ? xr(
    /** @type {Derived} */
    e
  ).wv : (j.get(e) ?? e).wv;
}
function Sr(e, t) {
  if (e !== null) {
    Xe !== 0 && j !== null && (Xe += t.length, Xe > 1e5 && (Ve ??= /* @__PURE__ */ new Map()));
    for (var r = 0; r < t.length; r++)
      if (Zi(e[r]) !== t[r]) return !1;
  }
  return !0;
}
function Bn(e, t, r = null) {
  if (e !== null)
    for (var n = 0; n < e.length; n++) {
      var i = e[n];
      if ((i.f & 2) === 0) {
        if (Zi(i) > t) return !0;
        continue;
      }
      var s = (
        /** @type {Derived} */
        i
      );
      if (j === null ? sr(
        /** @type {Derived} */
        i
      ) : s = xr(
        /** @type {Derived} */
        i
      ), s.wv > t) {
        var a = s === i ? (i.f & 67108864) !== 0 : !("dv" in s);
        if (a) return !0;
        if (r === null)
          r = /* @__PURE__ */ new Set();
        else if (r.has(s))
          continue;
        if (Bn(
          /** @type {DerivedRecord} */
          s.deps,
          t,
          r
        ))
          return !0;
        r.add(s);
      }
    }
  return !1;
}
function Ji(e) {
  return (e.f & 4194320) !== 0 && be?.get_record(e) || e;
}
function Pn(e) {
  var t = e.f;
  if ((t & 6144) === 0)
    return !1;
  if ((t & 67108864) !== 0) {
    if (Bn(e.deps, e.wv)) return !0;
  } else {
    if ((t & 2048) !== 0)
      return !0;
    var r = Ji(e), n = r.deps, i = r.dv;
    if (i === null) return !0;
    if (j === null) {
      var s = Xe !== 0, a = lr;
      if (s && (Xe += i.length, Xe > 1e5 && (Ve ??= /* @__PURE__ */ new Map(), (t & 512) === 0 && Ve.get(
        /** @type {Derived} */
        e
      ) === null)))
        return !1;
      for (var l = 0, f = i.length; l < f; l++) {
        var u = (
          /** @type {Value[]} */
          n[l]
        );
        if (sr(u), u.wv !== i[l]) return !0;
      }
      s && (t & 514) === 2 && a === lr && Ve?.set(
        /** @type {Derived} */
        e,
        null
      );
    } else if (!Sr(n, i))
      return !0;
  }
  return (t & 512) !== 0 && Fe(e, 1024), !1;
}
function Xi(e, t, r) {
  var n = e.reactions;
  if (n !== null && !(Je !== null && Je.has(e)))
    for (var i = r === void 0 ? 2048 : 4096, s = 0; s < n.length; s++) {
      var a = n[s];
      if ((a.f & 2) !== 0) {
        var l = (
          /** @type {Derived} */
          a
        );
        if (r ??= /* @__PURE__ */ new Set(), r.has(l)) continue;
        r.add(l), Xi(l, t, r);
      } else t === a && Ke.ensure().schedule(t, i);
    }
}
let Pt = null;
function ui({ deps: e, dv: t }) {
  return t === null || t.some((r, n) => (
    /** @type {Value[]} */
    e[n].wv !== r
  ));
}
function El(e) {
  return (e & 4194304) === 0 && (e & 32784) !== 32784 ? !1 : be !== null && be === te;
}
function Qi(e) {
  var t = se, r = Ie, n = zt, i = Pe, s = P, a = Je, l = Me, f = qe, u = Ot, o = e.f;
  se = /** @type {null | Value[]} */
  null, Ie = 0, zt = null, Pe = null, P = (o & 96) === 0 ? e : null, Je = null, Cr(e.ctx), qe = !1, Ot = ++kt;
  var c = Pt;
  Pt = null;
  try {
    e.f |= 2097152;
    var h = (
      /** @type {Function} */
      e.fn
    ), E = h();
    if (e.f |= 32768, fi(e, o, E, !1), $i() && Pe !== null && !qe && // bail out if the effect didn't read anything
    (se !== null || Ie > 0) && (e.f & 6146) === 0)
      for (var T = 0; T < /** @type {Source[]} */
      Pe.length; T++)
        Xi(
          Pe[T],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if (kt++, s.deps !== null)
        for (let _ = 0; _ < r; _ += 1)
          s.deps[_].rv = kt;
      if (t !== null)
        for (const _ of t)
          _.rv = kt;
      Pe !== null && (i === null ? i = Pe : i.push(.../** @type {Source[]} */
      Pe));
    }
    return E;
  } catch (_) {
    var F = _;
    try {
      F = xa(_);
    } finally {
      fi(e, o, F, F === _);
    }
    return F;
  } finally {
    Pt?.signal, e.f ^= 2097152, se = t, Ie = r, zt = n, Pe = i, P = s, Je = a, Cr(l), qe = f, Ot = u, Pt = c;
  }
}
function fi(e, t, r, n) {
  var i = e.deps, s = Ie + (se === null ? 0 : se.length), a = e.dv;
  if ((e.f & 16384) === 0) {
    if ((t & 2) !== 0 && ot) {
      for (var l = 0, f = 0; f < s; f++) {
        var u = f < Ie ? (
          /** @type {Value[]} */
          i[f]
        ) : (
          /** @type {Value[]} */
          se[f - Ie]
        );
        l = Math.max(l, ls(u));
      }
      ji = {
        v: r,
        wv: l,
        e: n,
        assigned: (t & 67108864) !== 0
      };
      return;
    }
    if ((t & 2) !== 0 && j === null && pt !== null && pt.next !== null && ts(
      /** @type {Derived} */
      e,
      t
    ), se === null && j === null && a !== null && s === i?.length && e.edges === i && (t & 4194320) === 0) {
      for (var o = 0; o < s; o++) a[o] = i[o].wv;
      a.length !== s && (a.length = s), (t & 2) !== 0 && es(
        /** @type {Derived} */
        e,
        r,
        n
      );
      return;
    }
    gl(e, t, s, r, n);
  }
}
function es(e, t, r) {
  var n = e.f & -67108865;
  (r || (n & 8388608) !== 0 || !e.equals(t)) && (e.v = t, e.wv = Yn(!0), n = r ? n | 8388608 : n & -8388609), e.f = n, cr(e);
}
function gl(e, t, r, n, i) {
  var s = El(t);
  if (j !== null && (t & 2) !== 0) {
    var a = j.get(
      /** @type {Derived} */
      e
    );
    a !== void 0 && a.wv !== /** @type {Derived} */
    e.wv && (s = !0);
  }
  var l = e.deps, f = l;
  (se !== null || Ie !== l?.length) && (f = Ie === 0 ? se : (
    /** @type {Value[]} */
    l.slice(0, Ie).concat(se ?? [])
  ));
  for (var u = !s && j === null && e.dv !== null ? e.dv : [], o = 0; o < r; o++) {
    var c = (
      /** @type {Value[]} */
      f[o]
    );
    u[o] = ml(c), j !== null && (t & 2) !== 0 && (u[o] !== c.wv || (c.f & 1026) === 2) && (s = !0);
  }
  u.length !== r && (u.length = r), !s && j !== null && (t & 2) !== 0 && ts(
    /** @type {Derived} */
    e,
    t
  );
  var h = s || ns(e), E = rl() && (e.f & 512) !== 0, T = e.edges;
  if (s && T !== null) {
    if (se !== null) {
      e.edges = T = T.slice();
      for (c of se)
        qt.call(T, c) || (T.push(c), E && (c.reactions ??= []).push(e));
    }
  } else if (!h && T === l) {
    if (T !== null)
      for (o = Ie; o < T.length; o++) kr(e, T[o]);
    if (E && se !== null)
      for (c of se) (c.reactions ??= []).push(e);
    e.edges = f;
  } else {
    var F = new Set(f);
    if (h)
      for (var _ = pt; _ !== null; _ = _.next)
        for (c of _.records?.get(e)?.deps ?? []) F.add(c);
    var k = h ? Array.from(F) : f;
    for (c of T ?? [])
      F.delete(c) || kr(e, c);
    if (E)
      for (c of F) (c.reactions ??= []).push(e);
    e.edges = k;
  }
  if (s) {
    var C = (
      /** @type {Batch} */
      be
    );
    (C.records ??= /* @__PURE__ */ new Map()).set(
      e,
      (t & 2) !== 0 ? {
        deps: f,
        dv: u,
        v: n,
        e: i,
        wv: wl(
          /** @type {Derived} */
          e,
          C,
          n,
          i
        ),
        ac: Pt
      } : { deps: f, dv: u, ac: Pt }
    );
  } else
    e.deps = f, e.dv = u, (t & 2) !== 0 && (es(
      /** @type {Derived} */
      e,
      n,
      i
    ), be?.records?.delete(e));
}
function ts(e, t) {
  var r = e.dv;
  if (
    // no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
    !(r === null || r.length === 0 || // an assigned value isn't a run, see `get_view`
    (t & 67108864) !== 0)
  )
    for (var n, i = pt; i !== null; i = i.next)
      i !== be && !i.records?.has(e) && (n ??= {
        deps: e.deps,
        dv: r.slice(),
        v: e.v,
        wv: e.wv,
        e: (t & 8388608) !== 0
      }, (i.records ??= /* @__PURE__ */ new Map()).set(e, n));
}
function ml(e) {
  if (j === null) return e.wv;
  if ((e.f & 2) !== 0) {
    var t = (
      /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
      St
    ), r = t.get(
      /** @type {Derived} */
      e
    );
    return r !== void 0 ? r.wv : zt?.get(
      /** @type {Derived} */
      e
    ) ?? -1;
  }
  return (j.get(e) ?? e).wv;
}
function wl(e, t, r, n) {
  if (!n) {
    var i = (
      /** @type {DerivedRecord | undefined} */
      t.get_record(e)
    );
    if (i !== void 0 && !i.e && e.equals.call(i, r))
      return i.wv;
    if ((e.f & 8388608) === 0 && e.equals(r)) return e.wv;
  }
  return Yn(!0);
}
function rs(e, t) {
  if (e.deps = t.deps, e.dv = (e.f & 2) !== 0 ? t.dv.slice() : t.dv, (e.f & 2) !== 0) {
    var r = (
      /** @type {Derived} */
      e
    );
    r.v = t.v, r.wv = /** @type {number} */
    t.wv, r.f = (t.e ? r.f | 8388608 : r.f & -8388609) & -67108865, cr(r);
  }
  e.ac = t.ac ?? null, t.ac = null;
}
function ns(e) {
  for (var t = pt; t !== null; t = t.next)
    if (t.records?.has(e)) return !0;
  return !1;
}
function bl(e) {
  var t = e.edges, r = e.deps;
  if (!(t === r || ns(e))) {
    for (
      var n of
      /** @type {Value[]} */
      t
    )
      (r === null || !qt.call(r, n)) && kr(e, n);
    e.edges = r;
  }
}
function is(e, t) {
  var r = e.reactions ??= [];
  qt.call(r, t) || r.push(t);
}
function kr(e, t) {
  let r = t.reactions;
  if (r !== null) {
    var n = ga.call(r, e);
    if (n !== -1) {
      var i = r.length - 1;
      i === 0 ? r = t.reactions = null : (r[n] = r[i], r.pop());
    }
  }
  if (r === null && (t.f & 2) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (se === null || !qt.call(se, t))) {
    var s = (
      /** @type {Derived} */
      t
    );
    (s.f & 512) !== 0 && (s.f ^= 512, St?.delete(s)), s.v !== we && cr(s), Ua(s), Vn(s);
  }
}
function Vn(e) {
  var t = e.edges;
  if (t !== null)
    for (var r = 0; r < t.length; r++)
      kr(e, t[r]);
}
function or(e) {
  var t = e.f;
  if ((t & 16384) === 0) {
    Fe(e, 1024);
    var r = U;
    U = e;
    try {
      if ((t & 16777232) !== 0 ? ol(e) : In(e), Hi(e), (e.f & 16384) !== 0) return;
      var n = Qi(e);
      e.teardown = typeof n == "function" ? n : null, (t & 96) === 0 && (e.wv = ar);
      var i;
      Fi && La && (e.f & 2048) !== 0 && e.edges;
    } finally {
      U = r;
    }
  }
}
function d(e) {
  var t = e.f, r = (t & 2) !== 0, n = !1, i = null;
  if (P !== null && !qe) {
    var s = U !== null && (U.f & 16384) !== 0;
    if (!s && (Je === null || !Je.has(e))) {
      n = r && (e.f & 512) === 0 && (P.f & 512) !== 0;
      var a = P.deps;
      if ((P.f & 2097152) !== 0)
        e.rv < kt && (e.rv = kt, se === null && a !== null && a[Ie] === e ? Ie++ : se === null ? se = [e] : se.push(e));
      else {
        i = P;
        var l = P.edges;
        (l === null || !qt.call(l, e)) && (P.edges = l === null ? [e] : [...l, e]), is(e, P);
      }
    }
  }
  if (ot) {
    var f = as(e);
    if (f !== void 0) {
      if (f.e) throw f.v;
      return f.v;
    }
  }
  var u;
  if (r) {
    var o = (
      /** @type {Derived} */
      e
    ), c = (o.f & 32768) === 0;
    if (n && (o.f |= 512), (t & 512) === 0 && !c && Xe === 0) {
      Xe = 1;
      try {
        j === null ? sr(o) : u = xr(o);
      } finally {
        _l();
      }
    } else j === null ? sr(o) : u = xr(o);
    if (u !== void 0 && (o.f & 512) === 0 && P !== null && !qe && (P.f & 2097152) !== 0) {
      var h = (zt ??= /* @__PURE__ */ new Map()).get(o);
      zt.set(o, h === void 0 || h === u.wv ? u.wv : -1);
    }
    n && !c && (Bi(o), ss(o));
  } else j !== null && (u = j.get(e));
  if (i !== null && Tl(i, e, u === void 0 ? e.wv : u.wv), u !== void 0 && u !== e) {
    if (u.e) throw u.v;
    return u.v;
  }
  if ((e.f & 8388608) !== 0)
    throw e.v;
  return e.v;
}
function Tl(e, t, r) {
  var n = Ji(e), i = n.deps;
  n.dv !== null && (i === null || !qt.call(i, t)) && (n.deps = i === null ? [t] : [...i, t], n.dv.push(r));
}
function ss(e) {
  if (e.f |= 512, e.edges !== null)
    for (const t of e.edges)
      is(t, e), (t.f & 2) !== 0 && (t.f & 512) === 0 && (Bi(
        /** @type {Derived} */
        t
      ), ss(
        /** @type {Derived} */
        t
      ));
}
function as(e) {
  var t = e.wv > Vr ? void 0 : ie?.reverted_values.get(e);
  if ((e.f & 2) === 0) return t;
  var r = (
    /** @type {Derived} */
    e
  ), n = (ie ?? Dr()).derived_cache, i = n.get(r);
  if (i !== void 0) return i;
  var s = t ?? j?.get(r), a = s === void 0 ? (r.f & 67108864) !== 0 : s.assigned, l = s === void 0 && !a ? r.dv : null, f = r.deps ?? [], u = a || l !== null, o = l?.length ?? f.length;
  s ??= {
    v: r.v,
    wv: r.wv,
    e: (r.f & 8388608) !== 0,
    assigned: (r.f & 67108864) !== 0
  };
  for (var c = 0; u && c < o; c++) {
    var h = ls(f[c]);
    u = l === null ? h <= s.wv : h === l[c];
  }
  return u ? i = s : (Pr(r), i = ji, s.wv < i.wv && !s.e && !i.e && r.equals.call(s, i.v) && (i.wv = s.wv)), n.set(r, i), i;
}
function ls(e) {
  return (as(e) ?? j?.get(e) ?? e).wv;
}
function Rl(e) {
  var t = qe;
  try {
    return qe = !0, e();
  } finally {
    qe = t;
  }
}
function tn(e) {
  return (j?.get(e) ?? e).v;
}
function di(e) {
  var t = ot && e.wv <= Vr ? ie?.reverted_values.get(e) : void 0;
  return (t ?? j?.get(e) ?? e).v;
}
function We(e) {
  if (typeof e != "object" || e === null || Qt in e || xi in e)
    return e;
  const t = Si(e);
  if (t !== wa && t !== ba)
    return e;
  var r = /* @__PURE__ */ new Map(), n = Lr(e), i = /* @__PURE__ */ K(0), s = Ot, a = (f) => {
    if (Ot === s)
      return f();
    var u = P, o = Ot;
    Qe(null), oi(s);
    var c = f();
    return Qe(u), oi(o), c;
  };
  n && r.set("length", /* @__PURE__ */ K(
    /** @type {any[]} */
    e.length
  ));
  var l = (f, u) => a(() => {
    var o = u?.writable ? u.value : we, c = /* @__PURE__ */ K(o);
    try {
      c.v = We(o);
    } catch {
    }
    return c;
  });
  return new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(f, u, o) {
        (!("value" in o) || o.configurable === !1 || o.enumerable === !1 || o.writable === !1) && ka(), er(i);
        var c = r.get(u);
        return c === void 0 ? a(() => {
          var h = /* @__PURE__ */ K(o.value);
          return r.set(u, h), h;
        }) : dt(c, o.value, !0), !0;
      },
      deleteProperty(f, u) {
        er(i);
        var o = r.get(u);
        return o === void 0 && u in f && (o = l(u, ct(f, u)), r.set(u, o)), o !== void 0 && (dt(o, we), ri(i)), !0;
      },
      get(f, u, o) {
        if (u === Qt)
          return e;
        var c = r.get(u), h = u in f;
        if (c === void 0 && (!h || ct(f, u)?.writable) && (c = a(() => {
          var T = We(h ? f[u] : we), F = /* @__PURE__ */ K(T);
          return F;
        }), r.set(u, c)), c !== void 0) {
          var E = d(c);
          return E === we ? void 0 : E;
        }
        return Reflect.get(f, u, o);
      },
      getOwnPropertyDescriptor(f, u) {
        this.has?.(f, u);
        var o = Reflect.getOwnPropertyDescriptor(f, u), c = r.get(u);
        if (c !== void 0) {
          var h = d(c);
          if (h === we)
            return;
          if (o && "value" in o)
            o.value = h;
          else
            return {
              enumerable: !0,
              configurable: !0,
              value: h,
              writable: !0
            };
        }
        return o;
      },
      has(f, u) {
        if (u === Qt)
          return !0;
        var o = r.get(u), c = o === void 0 && Reflect.has(f, u);
        if (o !== void 0 || (U !== null || P !== null) && (!c || ct(f, u)?.writable)) {
          o === void 0 && (o = a(() => {
            var E = c ? We(f[u]) : we, T = /* @__PURE__ */ K(E);
            return T;
          }), r.set(u, o));
          var h = d(o);
          return h !== we;
        }
        return c;
      },
      set(f, u, o, c) {
        er(i);
        var h = r.get(u), E = u in f;
        if (n && u === "length")
          for (var T = o; T < tn(
            /** @type {Source<number>} */
            h
          ); T += 1) {
            var F = r.get(T + "");
            F === void 0 && T in f && (F = l(T + "", ct(f, T)), r.set(T + "", F)), F !== void 0 && dt(F, we);
          }
        var _ = ct(f, u);
        if (h === void 0)
          (!E || _?.writable) && (h = l(u, _), dt(h, We(o)), r.set(u, h));
        else {
          E = tn(h) !== we;
          var k = a(() => We(o));
          dt(h, k);
        }
        if (_?.set && _.set.call(c, o), !E) {
          if (n && typeof u == "string") {
            var C = (
              /** @type {Source<number>} */
              r.get("length")
            ), S = Number(u);
            Number.isInteger(S) && S >= tn(C) && dt(C, S + 1);
          }
          ri(i);
        }
        return !0;
      },
      ownKeys(f) {
        d(i);
        var u = Reflect.ownKeys(f).filter((h) => {
          var E = r.get(h);
          return E === void 0 || di(E) !== we;
        });
        for (var [o, c] of r)
          di(c) !== we && !(o in f) && u.push(o);
        return u;
      },
      setPrototypeOf() {
        Oa();
      }
    }
  );
}
function ci(e) {
  try {
    if (e !== null && typeof e == "object" && Qt in e)
      return e[Qt];
  } catch {
  }
  return e;
}
function os(e, t) {
  return Object.is(ci(e), ci(t));
}
var vi, us = ki, fs = ki;
function Cl() {
  if (vi === void 0) {
    vi = window;
    var e = Element.prototype, t = Node.prototype, r = Text.prototype;
    us = ct(t, "firstChild").get, fs = ct(t, "nextSibling").get, ei(e) && (e[dn] = void 0, e[yi] = null, e[cn] = void 0, e.__e = void 0), ei(r) && (r[vn] = void 0);
  }
}
function xl(e) {
  return document.createTextNode(e);
}
function ur() {
  return document.createTextNode("");
}
function Gt() {
  return document.createTextNode("");
}
// @__NO_SIDE_EFFECTS__
function bt(e) {
  return (
    /** @type {TemplateNode | null} */
    us.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function et(e) {
  return (
    /** @type {TemplateNode | null} */
    fs.call(e)
  );
}
function m(e, t) {
  if (!M)
    return /* @__PURE__ */ bt(e);
  var r = /* @__PURE__ */ bt(Y);
  if (r === null)
    r = /** @type {TemplateNode} */
    at(Y, ur());
  else if (t && tt(r) !== fr) {
    var n = ur();
    return Tt(r, n), Le(n), n;
  }
  return t && zr(
    /** @type {Text} */
    r
  ), Le(r), r;
}
function Ge(e, t = !1) {
  if (!M) {
    var r = /* @__PURE__ */ bt(e);
    return Nl(r) && It(r) === "" ? /* @__PURE__ */ et(r) : r;
  }
  if (t) {
    if (tt(Y) !== fr) {
      var n = ur();
      return Y && Tt(Y, n), Le(n), n;
    }
    zr(
      /** @type {Text} */
      Y
    );
  }
  return Y;
}
function R(e, t = !1) {
  if (!M)
    return /* @__PURE__ */ bt(e);
  var r = m(e, t);
  return p(e), r;
}
function v(e, t = 1, r = !1) {
  let n = M ? Y : e;
  for (var i; t--; )
    i = n, n = /** @type {TemplateNode} */
    /* @__PURE__ */ et(n);
  if (!M)
    return n;
  if (r) {
    if (tt(n) !== fr) {
      var s = ur();
      return n === null ? i && Dl(i, s) : Tt(n, s), Le(s), s;
    }
    zr(
      /** @type {Text} */
      n
    );
  }
  return Le(n), n;
}
function ds(e) {
  e.textContent = "";
}
function cs() {
  if (vt === null) return !1;
  var e = (
    /** @type {Effect} */
    U.f
  );
  return (e & 32768) !== 0;
}
function vs(e, t, r) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElement(e)
  );
}
function Or() {
  return document.createDocumentFragment();
}
function yl(e = "") {
  return document.createComment(e);
}
function _s(e, t, r = "") {
  if (t.startsWith("xlink:")) {
    e.setAttributeNS("http://www.w3.org/1999/xlink", t, r);
    return;
  }
  return e.setAttribute(t, r);
}
function zr(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && tt(t) === fr; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
function Nl(e) {
  return e instanceof Comment;
}
function tt(e) {
  if (e != null)
    return e.nodeType;
}
function zn(e) {
  return e.nodeName;
}
function hs(e) {
  return (
    /** @type {TemplateNode | null} */
    e.lastChild
  );
}
function ps(e) {
  return (
    /** @type {TemplateNode | null} */
    e.parentNode
  );
}
function at(e, t) {
  return e.appendChild(t);
}
function Tt(e, t) {
  e.before(t);
}
function Dl(e, t) {
  e.after(t);
}
function Hn(e) {
  e.remove();
}
function Al(e, t) {
  return (
    /** @type {ChildNode} */
    e.removeChild(t)
  );
}
function Fl(e, t) {
  e.nodeValue = t;
}
function It(e) {
  return e.nodeValue;
}
function Hr(e, t) {
  return e.getAttribute(t);
}
function Ur(e, t) {
  e.removeAttribute(t);
}
function Sl(e, t) {
  return e.hasAttribute(t);
}
function kl(e, t) {
  e.innerHTML = t;
}
function Ol(e, t) {
  return document.importNode(e, t);
}
function $l(e, t, r, n) {
  e.addEventListener(t, r, n);
}
function Il(e, t, r, n) {
  e.style.setProperty(t, r, n);
}
function Ll(e, t) {
  e.style.removeProperty(t);
}
function Ml(e, t) {
  e.style.cssText = t;
}
function Yl(e, t, r) {
  e.classList.toggle(t, r);
}
Cl();
const Bl = "5";
typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(Bl);
const Pl = ":host{display:block}.bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.bar.start{justify-content:flex-start;gap:8px}.tabs{display:flex;gap:6px;flex-wrap:wrap}.tab{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid transparent;background:transparent;color:var(--nx-muted, #697584);font:inherit;cursor:pointer}.tab:hover{color:var(--nx-ink, #18222e)}.tab.active{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);font-weight:600}.panel{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px}h2,h3{margin:0 0 10px;font-size:1.05rem}.detail-title{font-size:1.2rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:14px}.card{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);display:flex;flex-direction:column;gap:2px;color:var(--nx-muted, #697584)}.num{font-size:1.8rem;font-weight:700;color:var(--nx-ink, #18222e)}.kv{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:6px 18px;margin:0}.kv dt{color:var(--nx-muted, #697584)}.kv dd{margin:0;overflow-wrap:anywhere}.mono{font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.9em}.muted{color:var(--nx-muted, #697584)}.small{font-size:.85em;margin:8px 0 0}.list{margin:0;padding-left:18px}.badge{display:inline-block;padding:2px 10px;border-radius:99px;font-size:.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e)}.badge.ok{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854)}.badge.warn{background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117)}.badge.bad{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e)}.meters{display:grid;gap:14px;margin-bottom:14px}.meter{height:10px;border-radius:99px;background:var(--nx-line, #e2e7ec);overflow:hidden;margin-top:4px}.meter span{display:block;height:100%;background:var(--nx-accent, #286854)}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top}th{color:var(--nx-muted, #697584);font-weight:600;font-size:.85rem}.link{background:none;border:0;padding:0;min-height:28px;font:inherit;font-weight:600;color:var(--nx-accent, #286854);cursor:pointer;text-align:left}.link:hover{text-decoration:underline}.alert{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px}.alert p{margin:0 0 8px}.btn{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer}.btn:hover{border-color:var(--nx-accent, #286854)}.btn:focus-visible,.tab:focus-visible,.link:focus-visible,select:focus-visible,.log:focus-visible{outline:2px solid var(--nx-accent, #286854);outline-offset:2px}.tail{display:flex;align-items:center;gap:8px;color:var(--nx-muted, #697584)}select{min-height:36px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;padding:0 8px}.log{margin:10px 0 0;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--nx-bg, #f5f6f8);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius-sm, 8px);padding:12px;font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.85rem}";
let jt = null;
function Vl(e) {
  e && (jt || (jt = new CSSStyleSheet(), jt.replaceSync(Pl)), e.adoptedStyleSheets.includes(jt) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, jt]));
}
function zl(e) {
  return class extends e {
    constructor() {
      super(), Vl(this.$$shadowRoot ?? this.shadowRoot);
    }
  };
}
const Hl = ["touchstart", "touchmove"];
function Ul(e) {
  return Hl.includes(e);
}
const Zt = /* @__PURE__ */ Symbol("events"), rn = /* @__PURE__ */ Symbol("propagation stopped at"), Es = /* @__PURE__ */ new Set(), wn = /* @__PURE__ */ new Set();
function _t(e, t, r) {
  (t[Zt] ??= {})[e] = r;
}
function gs(e) {
  for (var t = 0; t < e.length; t++)
    Es.add(e[t]);
  for (var r of wn)
    r(e);
}
const Er = /* @__PURE__ */ new Map();
function Gl(e) {
  var t = /* @__PURE__ */ new Set(), r = (n) => {
    for (var i = 0; i < n.length; i++) {
      var s = n[i];
      if (!t.has(s)) {
        t.add(s);
        var a = Ul(s);
        for (const u of [e, document]) {
          var l = Er.get(u);
          l === void 0 && (l = /* @__PURE__ */ new Map(), Er.set(u, l));
          var f = l.get(s);
          f === void 0 ? (u.addEventListener(s, _i, { passive: a }), l.set(s, 1)) : l.set(s, f + 1);
        }
      }
    }
  };
  return r(Mr(Es)), wn.add(r), () => {
    for (var n of t)
      for (const a of [e, document]) {
        var i = (
          /** @type {Map<string, number>} */
          Er.get(a)
        ), s = (
          /** @type {number} */
          i.get(n)
        );
        --s == 0 ? (a.removeEventListener(n, _i), i.delete(n), i.size === 0 && Er.delete(a)) : i.set(n, s);
      }
    wn.delete(r);
  };
}
let nn = null, sn = !1;
function _i(e) {
  var t = this, r = e.cancelBubble;
  if (!(r && e[rn] === t)) {
    r || delete e[rn];
    var n = (
      /** @type {Node} */
      t.ownerDocument
    ), i = e.type, s = e.composedPath?.() || [], a = (
      /** @type {null | Element} */
      s[0] || e.target
    );
    nn = e, sn || (sn = !0, setTimeout(() => {
      sn = !1, nn = null;
    }));
    var l = 0, f = nn === e && e[Zt];
    if (f) {
      var u = s.indexOf(f);
      if (u !== -1 && (t === document || t === /** @type {any} */
      window)) {
        e[Zt] = t;
        return;
      }
      var o = s.indexOf(t);
      if (o === -1)
        return;
      u <= o && (l = u);
    }
    if (a = /** @type {Element} */
    s[l] || e.target, a !== t) {
      ir(e, "currentTarget", {
        configurable: !0,
        get() {
          return a || n;
        }
      });
      var c = P, h = U;
      Qe(null), wt(null);
      try {
        for (var E, T = []; a !== null && a !== t; ) {
          try {
            var F = a[Zt]?.[i];
            F != null && (!/** @type {any} */
            a.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e.target === a) && F.call(a, e);
          } catch (_) {
            E ? T.push(_) : E = _;
          }
          if (e.cancelBubble) {
            r || (e[rn] = t);
            break;
          }
          l++, a = l < s.length ? (
            /** @type {Element} */
            s[l]
          ) : null;
        }
        if (E) {
          for (let _ of T)
            queueMicrotask(() => {
              throw _;
            });
          throw E;
        }
      } finally {
        a = null, e[Zt] = t, delete e.currentTarget, Qe(c), wt(h);
      }
    }
  }
}
const ql = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function Kl(e) {
  return (
    /** @type {string} */
    ql?.createHTML(e) ?? e
  );
}
function jl(e) {
  var t = vs("template");
  return kl(t, Kl(e.replaceAll("<!>", "<!---->"))), t.content;
}
function gt(e, t) {
  var r = (
    /** @type {Effect} */
    U
  );
  r.nodes === null && (r.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function x(e, t) {
  var r = (t & va) !== 0, n, i = !e.startsWith("<!>");
  return () => {
    if (M)
      return gt(Y, null), Y;
    n === void 0 && (n = jl(i ? e : "<!>" + e), r || (n = /** @type {TemplateNode} */
    /* @__PURE__ */ bt(n)));
    var s = (
      /** @type {TemplateNode} */
      Ol(n, !0)
    );
    if (r) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ bt(s)
      ), l = (
        /** @type {TemplateNode} */
        hs(s)
      );
      gt(a, l);
    } else
      gt(s, s);
    return s;
  };
}
function bn(e = "") {
  if (!M) {
    var t = xl(e + "");
    return gt(t, t), t;
  }
  var r = Y;
  return tt(r) !== fr ? (Tt(r, r = ur()), Le(r)) : zr(
    /** @type {Text} */
    r
  ), gt(r, r), r;
}
function an() {
  if (M)
    return gt(Y, null), Y;
  var e = Or(), t = yl(""), r = Gt();
  return at(e, t), at(e, r), gt(t, r), e;
}
function g(e, t) {
  if (M) {
    var r = (
      /** @type {Effect & { nodes: EffectNodes }} */
      U
    );
    ((r.f & 32768) === 0 || r.nodes.end === null) && (r.nodes.end = Y), Ir();
    return;
  }
  e !== null && Tt(
    e,
    /** @type {Node} */
    t
  );
}
var Wl = 589824;
class Zl {
  /** @type {Boundary | null} */
  parent;
  is_pending = !1;
  /**
   * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
   * Inherited from parent boundary, or defaults to identity.
   * @type {(error: unknown) => unknown}
   */
  transform_error;
  /** @type {TemplateNode} */
  #e;
  /** @type {TemplateNode | null} */
  #r = M ? Y : null;
  /** @type {BoundaryProps} */
  #t;
  /** @type {((anchor: Node) => void)} */
  #i;
  /** @type {Effect} */
  #s;
  /** @type {Effect | null} */
  #a = null;
  /** @type {Effect | null} */
  #n = null;
  /** @type {Effect | null} */
  #l = null;
  /** @type {DocumentFragment | null} */
  #u = null;
  /**
   * The number of pending async deriveds/expressions. Public so that `pending()` can
   * create the `effect_pending` source with the current count
   */
  local_pending_count = 0;
  #x = !1;
  /**
   * User effects created inside this boundary. They will run when the boundary is revealed
   * @type {Effect[]}
   */
  #f = [];
  /**
   * A source containing the number of pending async deriveds/expressions.
   * Only created if `$effect.pending()` is used inside the boundary,
   * otherwise updating the source results in needless `Batch.ensure()`
   * calls followed by no-op flushes. Created and cleared by `pending()` (outside the class, so
   * that `createSubscriber` is tree-shaken when `$effect.pending()` is unused)
   * @type {Source<number> | null}
   */
  effect_pending = null;
  /**
   * Subscribes the current reaction to `effect_pending`. Created by `pending()` on first use
   * @type {(() => void) | null}
   */
  effect_pending_subscriber = null;
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(t, r, n, i) {
    this.#e = t, this.#t = r, this.#i = (s) => {
      var a = (
        /** @type {Effect} */
        U
      );
      a.b = this, a.f |= 128, n(s);
    }, this.parent = /** @type {Effect} */
    U.b, this.transform_error = i ?? this.parent?.transform_error ?? ((s) => s), this.#s = $n(() => {
      if (M) {
        const s = Dn(
          /** @type {TemplateNode} */
          this.#r
        );
        if (Ir(), s.startsWith(_n)) {
          const l = JSON.parse(s.slice(_n.length));
          this.#d(l);
        } else
          this.#v();
      } else
        this.#p();
    }, Wl), M && (this.#e = Y);
  }
  #v() {
    var t = M;
    try {
      this.#a = Et(() => this.#i(this.#e));
    } catch (r) {
      t && Ze(!0), this.error(r);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #d(t) {
    const r = this.#t.failed, { reset: n, invoke_onerror: i } = this.#h(t);
    On(i), r && (this.#l = Et(() => {
      r(
        this.#e,
        () => t,
        () => n
      );
    }));
  }
  /**
   * Creates the `reset` function for a failed boundary, along with a function
   * that invokes `onerror` with it (if provided)
   * @param {unknown} error
   * @returns {{ reset: () => void, invoke_onerror: () => void }}
   */
  #h(t) {
    var r = !1, n = !1;
    const i = () => {
      if (!this.#c()) {
        if (r) {
          Ea();
          return;
        }
        r = !0, n && Ia(), this.#l !== null && Ut(this.#l, () => {
          this.#l = null;
        }), this.#E(() => {
          this.#p();
        });
      }
    };
    return { reset: i, invoke_onerror: () => {
      if (!this.#c())
        try {
          n = !0, this.#t.onerror?.(t, i), n = !1;
        } catch (a) {
          Yr(a, this.#s && this.#s.parent);
        }
    } };
  }
  #c() {
    return (this.#s.f & 33570816) !== 0;
  }
  #w() {
    this.#t.pending;
  }
  #p() {
    try {
      this.local_pending_count = 0, this.#a = Et(() => {
        this.#i(this.#e);
      });
      const n = An ? this.#t.pending : void 0;
      var t = Ke.ensure(), r;
      n && this.is_ready(t);
    } catch (n) {
      this.error(n);
    }
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(t) {
    this.#f.push(t);
  }
  /**
   * @template T
   * @param {() => T} fn
   */
  #E(t) {
    var r = U, n = P, i = Me;
    wt(this.#s), Qe(this.#s), Cr(this.#s.ctx);
    try {
      return Ke.ensure(), t();
    } finally {
      wt(r), Qe(n), Cr(i);
    }
  }
  /**
   * @param {Batch} batch
   */
  is_ready(t) {
    return t.is_boundary_ready(
      /** @type {Effect} */
      this.#a
    );
  }
  reveal() {
    this.is_pending = !1, this.#n && Ut(this.#n, () => {
      this.#n = null;
    }), this.#u && (Tt(this.#e, this.#u), this.#u = null);
  }
  /**
   * @param {Effect[]} queue
   */
  queue_effects(t) {
    for (const r of this.#f)
      Fe(r, 2048), t.push(r);
    this.#f.length = 0;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary.
   * Do not call from inside the class
   * @param {1 | -1} d
   */
  update_effect_pending(t) {
  }
  /** @param {unknown} error */
  error(t) {
    throw t;
  }
  /**
   * @param {unknown} error
   */
  #b(t) {
  }
}
function b(e, t) {
  var r = t == null ? "" : typeof t == "object" ? `${t}` : t;
  r !== /** @type {any} */
  (e[vn] ??= It(e)) && (e[vn] = r, Fl(e, `${r}`));
}
function ms(e, t) {
  return ws(e, t);
}
function Jl(e, t) {
  t.intro = t.intro ?? !1;
  const r = t.target, n = M, i = Y;
  try {
    for (var s = /* @__PURE__ */ bt(r); s && (tt(s) !== dr || It(s) !== Di); )
      s = /* @__PURE__ */ et(s);
    if (!s)
      throw mt;
    Ze(!0), Le(
      /** @type {Comment} */
      s
    );
    const a = ws(e, { ...t, anchor: s });
    return Ze(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== mt && console.warn("Failed to hydrate: ", a), t.recover === !1 && Sa(), ds(r), Ze(!1), ms(e, t);
  } finally {
    Ze(n), Le(i);
  }
}
function ws(e, t) {
  return Xl(e, t);
}
function Xl(e, { target: t, anchor: r, props: n = {}, events: i, context: s, intro: a = !0, transformError: l, renderer: f }) {
  var u = void 0, o = sl(() => {
    var c = r ?? /** @type {Text} */
    at(
      /** @type {Node} */
      t,
      Gt()
    );
    new Zl(
      /** @type {TemplateNode} */
      c,
      {
        pending: () => {
        }
      },
      (E) => {
        Sn({});
        var T = (
          /** @type {ComponentContext} */
          Me
        );
        if (s && (T.c = s), i && (n.$$events = i), M && gt(
          /** @type {TemplateNode} */
          E,
          null
        ), u = e(E, n) || Oi(), M && (U.nodes.end = Y, Y === null || tt(Y) !== dr || It(Y) !== Nn))
          throw $r(), mt;
        kn();
      },
      l
    );
    var h = f ? null : Gl(
      /** @type {EventTarget} */
      t
    );
    return () => {
      if (h?.(), c !== r) {
        var E = ps(
          /** @type {Node} */
          c
        );
        E && Al(
          E,
          /** @type {ChildNode} */
          c
        );
      }
    };
  });
  return Tn.set(u, o), u;
}
let Tn = /* @__PURE__ */ new WeakMap();
function Ql(e, t) {
  const r = Tn.get(e);
  return r ? (Tn.delete(e), r(t)) : Promise.resolve();
}
class eo {
  /** @type {TemplateNode} */
  anchor;
  /** @type {Map<Batch, Key>} */
  #e = /* @__PURE__ */ new Map();
  /**
   * Map of keys to effects that are currently rendered in the DOM.
   * These effects are visible and actively part of the document tree.
   * Example:
   * ```
   * {#if condition}
   * 	foo
   * {:else}
   * 	bar
   * {/if}
   * ```
   * Can result in the entries `true->Effect` and `false->Effect`
   * @type {Map<Key, Effect>}
   */
  #r = /* @__PURE__ */ new Map();
  /**
   * Similar to #onscreen with respect to the keys, but contains branches that are not yet
   * in the DOM, because their insertion is deferred.
   * @type {Map<Key, Branch>}
   */
  #t = /* @__PURE__ */ new Map();
  /**
   * Keys of effects that are currently outroing
   * @type {Set<Key>}
   */
  #i = /* @__PURE__ */ new Set();
  /**
   * Whether to pause (i.e. outro) on change, or destroy immediately.
   * This is necessary for `<svelte:element>`
   */
  #s = !0;
  /**
   * The renderer that was active when this BranchManager was created.
   * Needed so that #commit can push the correct renderer when doing DOM operations
   * outside of an effect context (e.g. as a batch commit callback).
   * @type {Renderer | null}
   */
  #a = null;
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(t, r = !0) {
    this.anchor = t, this.#s = r, this.#a = Yi;
  }
  /**
   * @param {Batch} batch
   */
  #n = (t) => {
    if (this.#e.has(t)) {
      var r = (
        /** @type {Key} */
        this.#e.get(t)
      ), n = this.#r.get(r);
      if (n)
        Fr(n), this.#i.delete(r);
      else {
        var i = this.#t.get(r);
        i && (Fr(i.effect), this.#r.set(r, i.effect), this.#t.delete(r), Hn(
          /** @type {ChildNode} */
          hs(i.fragment)
        ), Tt(this.anchor, i.fragment), n = i.effect, n.f &= -33554433);
      }
      this.#l(t);
      for (const [s, a] of this.#r) {
        if (s === r || this.#i.has(s)) continue;
        const l = () => {
          if (Array.from(this.#e.values()).includes(s)) {
            var u = Or();
            Ki(a, u), at(u, Gt()), this.#t.set(s, { effect: a, fragment: u });
          } else
            ze(a);
          this.#i.delete(s), this.#r.delete(s);
        };
        this.#s || !n ? (this.#i.add(s), Ut(a, l, !1)) : l();
      }
    }
  };
  /**
   * @param {Batch} batch
   */
  #l = (t) => {
    for (const n of this.#e.keys())
      (n === t || !n.linked) && this.#e.delete(n);
    const r = Array.from(this.#e.values());
    for (const [n, i] of this.#t)
      r.includes(n) || (ze(i.effect), this.#t.delete(n));
  };
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, r) {
    var n = (
      /** @type {Batch} */
      te
    ), i = cs();
    if (r && !this.#r.has(t) && !this.#t.has(t))
      if (i) {
        var s = Or(), a = Gt();
        at(s, a);
        var l = Et(() => r(a));
        l.f |= 33554432, n.unskip_new_effect(l), this.#t.set(t, { effect: l, fragment: s });
      } else
        this.#r.set(
          t,
          Et(() => r(this.anchor))
        );
    if (this.#e.set(n, t), i) {
      for (const [u, o] of this.#r)
        u === t ? n.unskip_effect(o) : n.skip_effect(o);
      for (const [u, o] of this.#t)
        u === t ? n.unskip_effect(o.effect) : n.skip_effect(o.effect);
      n.oncommit(this.#n), n.ondiscard(this.#l);
    } else if (M && (this.anchor = Y), this.#n(n), n !== null && n.has_skipped_branches) {
      var f = this.#r.get(t);
      f !== void 0 && n.unskip_effect(f);
    }
  }
}
function Q(e, t, r = !1) {
  var n;
  M && (n = Y, Ir());
  var i = new eo(e), s = r ? 65536 : 0;
  function a(l, f) {
    if (M) {
      var u = Dn(
        /** @type {TemplateNode} */
        n
      );
      if (l !== parseInt(u.substring(1))) {
        var o = hn();
        Le(o), i.anchor = o, Ze(!1), i.ensure(l, f), Ze(!0);
        return;
      }
    }
    i.ensure(l, f);
  }
  $n(() => {
    var l = !1;
    t((f, u = 0) => {
      l = !0, a(u, f);
    }), l || a(-1, null);
  }, s);
}
const hi = [...` 	
\r\f \v\uFEFF`];
function to(e, t, r) {
  var n = e == null ? "" : "" + e;
  if (t && (n = n ? n + " " + t : t), r) {
    for (var i of Object.keys(r))
      if (r[i])
        n = n ? n + " " + i : i;
      else if (n.length)
        for (var s = i.length, a = 0; (a = n.indexOf(i, a)) >= 0; ) {
          var l = a + s;
          (a === 0 || hi.includes(n[a - 1])) && (l === n.length || hi.includes(n[l])) ? n = (a === 0 ? "" : n.substring(0, a)) + n.substring(l + 1) : a = l;
        }
  }
  return n === "" ? null : n;
}
function pi(e, t = !1) {
  var r = t ? " !important;" : ";", n = "";
  for (var i of Object.keys(e)) {
    var s = e[i];
    s != null && s !== "" && (n += " " + i + ": " + s + r);
  }
  return n;
}
function ro(e, t) {
  if (t) {
    var r = "", n, i;
    return Array.isArray(t) ? (n = t[0], i = t[1]) : n = t, n && (r += pi(n)), i && (r += pi(i, !0)), r = r.trim(), r === "" ? null : r;
  }
  return String(e);
}
function ht(e, t) {
  return t;
}
function no(e, t, r) {
  for (var n = [], i = t.length, s, a = 0; a < i; a++) {
    let o = t[a];
    Ut(
      o,
      () => {
        if (s) {
          if (s.pending.delete(o), s.done.add(o), s.pending.size === 0) {
            var c = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            Rn(e, Mr(s.done)), c.delete(s), c.size === 0 && (e.outrogroups = null);
          }
        } else
          n.push(o);
      },
      !1
    );
  }
  if (n.length === i) {
    var l = r !== null && e.pending.size === 0;
    if (l) {
      var f = (
        /** @type {Element} */
        r
      ), u = (
        /** @type {Element} */
        ps(f)
      );
      ds(u), at(u, f), e.items.clear();
    }
    Rn(e, t, !l);
  } else {
    s = {
      pending: new Set(t),
      done: new Set(n)
    };
    for (const o of n)
      s.pending.delete(o);
    (e.outrogroups ??= /* @__PURE__ */ new Set()).add(s);
  }
}
function bs(e) {
  var t = /* @__PURE__ */ new Set();
  for (const r of e.pending.values())
    for (const n of r)
      t.add(
        /** @type {EachItem} */
        e.items.get(n).e
      );
  return t;
}
function Rn(e, t, r = !0) {
  for (var n = e.pending.size > 0 ? bs(e) : void 0, i = 0; i < t.length; i++) {
    var s = t[i];
    if (n?.has(s)) {
      s.f |= 33554432;
      const a = Or();
      Ki(s, a), s !== e.effect.last && (Ue(e, s.prev, s.next), Ue(e, e.effect.last, s), Ue(e, s, null));
    } else
      ze(t[i], r);
  }
}
function io(e, t) {
  if (e.outrogroups !== null) {
    for (const r of e.outrogroups)
      if (r.pending.has(t) || r.done.has(t)) return !0;
  }
  return !1;
}
var Ei = /* @__PURE__ */ new WeakMap(), gi = {};
function mi() {
  var e = Ei.get(gi);
  if (e) return e;
  var t = Gt();
  return Ei.set(gi, t), t;
}
function $e(e, t, r, n, i, s = null) {
  var a = e, l = /* @__PURE__ */ new Map(), f = (t & Ni) !== 0;
  if (f) {
    var u = (
      /** @type {Element} */
      e
    );
    a = M ? Le(/* @__PURE__ */ bt(u)) : (
      /** @type {Text} */
      at(u, Gt())
    );
  }
  M && Ir();
  var o = null, c = /* @__PURE__ */ za(() => {
    var S = r();
    return (
      /** @type {V[]} */
      Lr(S) ? S : S == null ? [] : Mr(S)
    );
  }), h = /* @__PURE__ */ new Map(), E = !0;
  function T(S) {
    if ((C.effect.f & 16384) === 0) {
      C.pending.delete(S);
      var D = d(c);
      C.fallback = o, so(C, D, a, t, n), o !== null && (D.length === 0 ? (o.f & 33554432) === 0 ? Fr(o) : (o.f ^= 33554432, Jt(o, null, a)) : Ut(o, () => {
        o = null;
      })), _();
    }
  }
  function F(S) {
    C.pending.delete(S), (C.effect.f & 16384) === 0 && _();
  }
  function _() {
    for (var S, D = C.effect.last; D !== null; ) {
      var Ye = D.prev;
      if ((D.f & 32) !== 0 && D !== o) {
        if ((D.f & 33554432) === 0) break;
        S ??= bs(C), !S.has(D) && !io(C, D) && ze(D);
      }
      D = Ye;
    }
  }
  var k = $n(() => {
    var S = (
      /** @type {V[]} */
      d(c)
    ), D = S.length;
    let Ye = !1;
    if (M) {
      var q = Dn(a) === Ai;
      q !== (D === 0) && (a = hn(), Le(a), Ze(!1), Ye = !0);
    }
    for (var z = /* @__PURE__ */ new Set(), $ = (
      /** @type {Batch} */
      te
    ), re = cs(), oe = 0; oe < D; oe += 1) {
      M && tt(Y) === dr && It(Y) === Nn && (a = /** @type {Comment} */
      Y, Ye = !0, Ze(!1));
      var ne = S[oe], Te = n(ne, oe), ue = E ? null : l.get(Te);
      ue ? (ue.v && Nr(ue.v, ne), ue.i && Nr(ue.i, oe), re && $.unskip_effect(ue.e)) : (ue = ao(
        l,
        E ? a : mi(),
        ne,
        Te,
        oe,
        i,
        t,
        r
      ), E || (ue.e.f |= 33554432, re && $.unskip_new_effect(ue.e)), l.set(Te, ue)), z.add(Te);
    }
    if (D === 0 && s && !o && (E ? o = Et(() => s(a)) : (o = Et(() => s(mi())), o.f |= 33554432, re && $.unskip_new_effect(o))), re && o !== null && (D === 0 ? $.unskip_effect(o) : $.skip_effect(o)), D > z.size && ya(), M && D > 0 && Le(hn()), !E) {
      if (h.set($, z), re) {
        for (const [Se, Re] of l)
          z.has(Se) || $.skip_effect(Re.e);
        $.oncommit(T), $.ondiscard(F);
      } else if (T($), $ !== null && $.has_skipped_branches) {
        for (const Se of z) {
          var rt = l.get(Se);
          rt !== void 0 && $.unskip_effect(rt.e);
        }
        D === 0 && o !== null && $.unskip_effect(o);
      }
    }
    Ye && Ze(!0), d(c);
  }), C = { effect: k, flags: t, items: l, pending: h, outrogroups: null, fallback: o };
  E = !1, M && (a = Y);
}
function Wt(e) {
  for (; e !== null && (e.f & 32) === 0; )
    e = e.next;
  return e;
}
function so(e, t, r, n, i) {
  var s = (n & da) !== 0, a = t.length, l = e.items, f = Wt(e.effect.first), u, o = null, c, h = [], E = [], T, F, _, k;
  if (s)
    for (k = 0; k < a; k += 1)
      T = t[k], F = i(T, k), _ = /** @type {EachItem} */
      l.get(F).e, (_.f & 33554432) === 0 && (_.nodes?.a?.measure(), (c ??= /* @__PURE__ */ new Set()).add(_));
  for (k = 0; k < a; k += 1) {
    if (T = t[k], F = i(T, k), _ = /** @type {EachItem} */
    l.get(F).e, e.outrogroups !== null)
      for (const ne of e.outrogroups)
        ne.pending.delete(_), ne.done.delete(_);
    if ((_.f & 8192) !== 0 && (Fr(_), s && (_.nodes?.a?.unfix(), (c ??= /* @__PURE__ */ new Set()).delete(_))), (_.f & 33554432) !== 0)
      if (_.f ^= 33554432, _ === f)
        Jt(_, null, r);
      else {
        var C = o ? o.next : f;
        _ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), Ue(e, o, _), Ue(e, _, C), Jt(_, C, r), o = _, h = [], E = [], f = Wt(o.next);
        continue;
      }
    if (_ !== f) {
      if (u !== void 0 && u.has(_)) {
        if (h.length < E.length) {
          var S = E[0], D;
          o = S.prev;
          var Ye = h[0], q = h[h.length - 1];
          for (D = 0; D < h.length; D += 1)
            Jt(h[D], S, r);
          for (D = 0; D < E.length; D += 1)
            u.delete(E[D]);
          Ue(e, Ye.prev, q.next), Ue(e, o, Ye), Ue(e, q, S), f = S, o = q, k -= 1, h = [], E = [];
        } else
          u.delete(_), Jt(_, f, r), Ue(e, _.prev, _.next), Ue(e, _, o === null ? e.effect.first : o.next), Ue(e, o, _), o = _;
        continue;
      }
      for (h = [], E = []; f !== null && f !== _; )
        (u ??= /* @__PURE__ */ new Set()).add(f), E.push(f), f = Wt(f.next);
      if (f === null)
        continue;
    }
    (_.f & 33554432) === 0 && h.push(_), o = _, f = Wt(_.next);
  }
  if (e.outrogroups !== null) {
    for (const ne of e.outrogroups)
      ne.pending.size === 0 && (Rn(e, Mr(ne.done)), e.outrogroups?.delete(ne));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (f !== null || u !== void 0) {
    var z = [];
    if (u !== void 0)
      for (_ of u)
        (_.f & 8192) === 0 && z.push(_);
    for (; f !== null; )
      (f.f & 8192) === 0 && f !== e.fallback && z.push(f), f = Wt(f.next);
    var $ = z.length;
    if ($ > 0) {
      var re = (n & Ni) !== 0 && a === 0 ? r : null;
      if (s) {
        for (k = 0; k < $; k += 1) {
          var oe = z[k].nodes?.a;
          oe?.measure(), oe?.capture_size();
        }
        for (k = 0; k < $; k += 1) z[k].nodes?.a?.set_position();
        for (k = 0; k < $; k += 1) z[k].nodes?.a?.set_transform();
      }
      no(e, z, re);
    }
  }
  s && On(() => {
    if (c !== void 0)
      for (_ of c)
        _.nodes?.a?.apply();
  });
}
function ao(e, t, r, n, i, s, a, l) {
  var f = (a & ua) !== 0 ? (a & ca) === 0 ? /* @__PURE__ */ Pi(r, !1, !1) : yr(r) : null, u = (a & fa) !== 0 ? yr(i) : null;
  return {
    v: f,
    i: u,
    e: Et(() => (s(t, f ?? r, u ?? i, l), () => {
      e.delete(n);
    }))
  };
}
function Jt(e, t, r) {
  if (e.nodes)
    for (var n = e.nodes.start, i = e.nodes.end, s = t && (t.f & 33554432) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : r; n !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ et(n)
      );
      if (Tt(s, n), n === i)
        return;
      n = a;
    }
}
function Ue(e, t, r) {
  t === null ? e.effect.first = r : t.next = r, r === null ? e.effect.last = t : r.prev = t;
}
function Cn(e, t, r, n, i, s) {
  var a = (
    /** @type {any} */
    e[dn]
  );
  if (M || a !== r || a === void 0 || // for edge case of `class={undefined}`
  // custom renderers only deal in attributes, so rather than toggling individual classes
  // (which would mean editing the `class` attribute), always set the whole thing
  Fn) {
    var l = to(r, n, s);
    (!M || l !== Hr(e, "class")) && (l == null ? Ur(e, "class") : e.className = l), e[dn] = r;
  } else if (s && i !== s)
    for (var f in s) {
      var u = !!s[f];
      (i == null || u !== !!i[f]) && Yl(
        /** @type {HTMLElement} */
        e,
        f,
        u
      );
    }
  return s;
}
function ln(e, t = {}, r, n) {
  for (var i in r) {
    var s = r[i];
    t[i] !== s && (r[i] == null ? Ll(
      /** @type {HTMLElement} */
      e,
      i
    ) : Il(
      /** @type {HTMLElement} */
      e,
      i,
      s,
      n
    ));
  }
}
function wi(e, t, r, n) {
  var i = (
    /** @type {any} */
    e[cn]
  );
  if (M || i !== t || Fn) {
    var s = ro(t, n);
    (!M || s !== Hr(e, "style")) && (s == null ? Ur(e, "style") : Ml(
      /** @type {HTMLElement} */
      e,
      s
    )), e[cn] = t;
  } else n && (Array.isArray(n) ? (ln(e, r?.[0], n[0]), ln(e, r?.[1], n[1], "important")) : ln(e, r, n));
  return n;
}
function lo(e, t) {
  t ? Sl(e, "selected") || _s(e, "selected", "") : Ur(e, "selected");
}
function oo(e, t) {
  var r = e.__defaultValue, n = e.multiple, i = n ? r ?? [] : null;
  if (!(n && !Lr(i))) {
    e.selectedIndex;
    for (var s of e.options) {
      var a = Ht(s);
      lo(
        s,
        n ? (
          /** @type {any[]} */
          i.includes(a)
        ) : os(a, r)
      );
    }
  }
}
function Ts(e, t, r = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!Lr(t))
      return pa();
    for (var n of e.options)
      n.selected = t.includes(Ht(n));
    return;
  }
  for (n of e.options) {
    var i = Ht(n);
    if (os(i, t)) {
      n.selected = !0;
      return;
    }
  }
  (!r || t !== void 0) && (e.selectedIndex = -1);
}
function uo(e) {
  var t = new MutationObserver((r) => {
    r.every(co) || ("__defaultValue" in e && oo(e), "__value" in e && Ts(e, e.__value));
  });
  t.observe(e, {
    // Listen to option element changes
    childList: !0,
    subtree: !0,
    // because of <optgroup>
    // Listen to option element value attribute changes
    // (doesn't get notified of select value changes,
    // because that property is not reflected as an attribute)
    attributes: !0,
    attributeFilter: ["value"]
  }), nl(() => {
    t.disconnect();
  });
}
function fo(e, t, r = t) {
  var n = /* @__PURE__ */ new WeakSet(), i = !0;
  cl(e, "change", (s) => {
    var a = s ? "[selected]" : ":checked", l;
    if (e.multiple)
      l = [].map.call(e.querySelectorAll(a), Ht);
    else {
      var f = e.querySelector(a) ?? // will fall back to first non-disabled option if no option is selected
      e.querySelector("option:not([disabled])");
      l = f && Ht(f);
    }
    r(l), e.__value = l, te !== null && n.add(te);
  }), al(() => {
    var s = t();
    if (!(e === document.activeElement && n.has(
      /** @type {Batch} */
      be
    ))) {
      if (Ts(e, s, i), i && s === void 0) {
        var a = e.querySelector(":checked");
        a !== null && (s = Ht(a), r(s));
      }
      e.__value = s, i = !1;
    }
  });
}
function Ht(e) {
  return "__value" in e ? e.__value : e.value;
}
function co(e) {
  if (
    /** @type {Element} */
    e.target.closest("selectedcontent") !== null
  )
    return !0;
  if (e.type === "childList") {
    var t = [...e.addedNodes, ...e.removedNodes];
    return t.length > 0 && t.every((r) => r.nodeName === "SELECTEDCONTENT");
  }
  return !1;
}
const vo = /* @__PURE__ */ Symbol("is custom element"), _o = /* @__PURE__ */ Symbol("is html"), ho = oa ? "link" : "LINK";
function xn(e, t, r, n) {
  var i = po(e);
  if (!(M && (i[t] = Hr(e, t), t === "src" || t === "srcset" || t === "href" && zn(e) === ho))) {
    var s = i[t];
    s !== (i[t] = r) && (r == null ? Ur(e, t) : typeof r != "string" && Eo(e).has(t) ? e[t] = r : M && (typeof r == "number" || typeof r == "boolean") && s === String(r) || _s(e, t, r));
  }
}
function po(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[yi] ??= {
      [vo]: zn(e).includes("-"),
      [_o]: e.namespaceURI === _a
    }
  );
}
var bi = /* @__PURE__ */ new Map();
function Eo(e) {
  var t = Hr(e, "is"), r = t || zn(e), n = bi.get(r);
  if (n) return n;
  n = /* @__PURE__ */ new Set(), (!customElements || !(t || r.includes("-")) || customElements.get(t || r.toLowerCase())) && bi.set(r, n);
  for (var i, s = e, a = Element.prototype; a !== s; ) {
    i = ma(s);
    for (var l in i)
      i[l].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      l !== "innerHTML" && l !== "textContent" && l !== "innerText" && n.add(l);
    s = Si(s);
  }
  return n;
}
function Xt(e, t, r, n) {
  var i = (
    /** @type {V} */
    n
  ), s = !0, a = () => (s && (s = !1, i = /** @type {V} */
  n), i), l;
  l = /** @type {V} */
  e[t], l === void 0 && n !== void 0 && (l = a());
  var f;
  f = () => {
    var c = (
      /** @type {V} */
      e[t]
    );
    return c === void 0 ? a() : (s = !0, c);
  };
  var u = /* @__PURE__ */ Br(f), o = (
    /** @type {Effect} */
    U
  );
  return (
    /** @type {() => V} */
    (function(c, h) {
      if (arguments.length > 0) {
        const E = h ? d(u) : c;
        return L(u, E), i !== void 0 && (i = E), c;
      }
      return (o.f & 16384) !== 0 ? u.v : d(u);
    })
  );
}
function go(e) {
  return new mo(e);
}
class mo {
  /** @type {any} */
  #e;
  /** @type {Record<string, any>} */
  #r;
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(t) {
    var r = /* @__PURE__ */ new Map(), n = (a, l) => {
      var f = /* @__PURE__ */ Pi(l, !1, !1);
      return r.set(a, f), f;
    };
    const i = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, l) {
          return d(r.get(l) ?? n(l, Reflect.get(a, l)));
        },
        has(a, l) {
          return l === la ? !0 : (d(r.get(l) ?? n(l, Reflect.get(a, l))), Reflect.has(a, l));
        },
        set(a, l, f) {
          return L(r.get(l) ?? n(l, f), f), Reflect.set(a, l, f);
        }
      }
    ), s = {
      target: t.target,
      anchor: t.anchor,
      props: i,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    };
    this.#r = t.hydrate ? Jl(t.component, s) : ms(t.component, s), (!t?.props?.$$host || t.sync === !1) && Bt(), this.#e = i.$$events;
    for (const a of Object.keys(this.#r))
      a === "$set" || a === "$destroy" || a === "$on" || ir(this, a, {
        get() {
          return this.#r[a];
        },
        /** @param {any} value */
        set(l) {
          this.#r[a] = l;
        },
        enumerable: !0
      });
    this.#r.$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(i, a);
    }, this.#r.$destroy = () => {
      Ql(this.#r);
    };
  }
  /** @param {Record<string, any>} props */
  $set(t) {
    this.#r.$set(t);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(t, r) {
    this.#e[t] = this.#e[t] || [];
    const n = (...i) => r.call(this, ...i);
    return this.#e[t].push(n), () => {
      this.#e[t] = this.#e[t].filter(
        /** @param {any} fn */
        (i) => i !== n
      );
    };
  }
  $destroy() {
    this.#r.$destroy();
  }
}
let Rs;
typeof HTMLElement == "function" && (Rs = class extends HTMLElement {
  /** The Svelte component constructor */
  $$ctor;
  /** Slots */
  $$s;
  /** @type {any} The Svelte component instance */
  $$c;
  /** Whether or not the custom element is connected */
  $$cn = !1;
  /** @type {Record<string, any>} Component props data */
  $$d = {};
  /** `true` if currently in the process of reflecting component props back to attributes */
  $$r = !1;
  /** @type {Record<string, CustomElementPropDefinition>} Props definition (name, reflected, type etc) */
  $$p_d = {};
  /** @type {Record<string, EventListenerOrEventListenerObject[]>} Event listeners */
  $$l = {};
  /** @type {Map<EventListenerOrEventListenerObject, Function>} Event listener unsubscribe functions */
  $$l_u = /* @__PURE__ */ new Map();
  /** @type {any} The managed render effect for reflecting attributes */
  $$me;
  /** @type {ShadowRoot | null} The ShadowRoot of the custom element */
  $$shadowRoot = null;
  /**
   * @param {*} $$componentCtor
   * @param {*} $$slots
   * @param {ShadowRootInit | undefined} shadow_root_init
   */
  constructor(e, t, r) {
    super(), this.$$ctor = e, this.$$s = t, r && (this.$$shadowRoot = this.attachShadow(r));
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  addEventListener(e, t, r) {
    if (this.$$l[e] = this.$$l[e] || [], this.$$l[e].push(t), this.$$c) {
      const n = this.$$c.$on(e, t);
      this.$$l_u.set(t, n);
    }
    super.addEventListener(e, t, r);
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  removeEventListener(e, t, r) {
    if (super.removeEventListener(e, t, r), this.$$c) {
      const n = this.$$l_u.get(t);
      n && (n(), this.$$l_u.delete(t));
    }
  }
  async connectedCallback() {
    if (this.$$cn = !0, !this.$$c) {
      let t = function(i) {
        return (s) => {
          const a = vs("slot");
          i !== "default" && (a.name = i), g(s, a);
        };
      };
      var e = t;
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const r = {}, n = wo(this);
      for (const i of this.$$s)
        i in n && (i === "default" && !this.$$d.children ? (this.$$d.children = t(i), r.default = !0) : r[i] = t(i));
      for (const i of this.attributes) {
        const s = this.$$g_p(i.name);
        s in this.$$d || (this.$$d[s] = Tr(s, i.value, this.$$p_d, "toProp"));
      }
      for (const i in this.$$p_d)
        !(i in this.$$d) && this[i] !== void 0 && (this.$$d[i] = this[i], delete this[i]);
      this.$$c = go({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: r,
          $$host: this
        }
      }), this.$$me = il(() => {
        ll(() => {
          this.$$r = !0;
          for (const i of Rr(this.$$c)) {
            if (!this.$$p_d[i]?.reflect) continue;
            this.$$d[i] = this.$$c[i];
            const s = Tr(
              i,
              this.$$d[i],
              this.$$p_d,
              "toAttribute"
            );
            s == null ? this.removeAttribute(this.$$p_d[i].attribute || i) : this.setAttribute(this.$$p_d[i].attribute || i, s);
          }
          this.$$r = !1;
        });
      });
      for (const i in this.$$l)
        for (const s of this.$$l[i]) {
          const a = this.$$c.$on(i, s);
          this.$$l_u.set(s, a);
        }
      this.$$l = {};
    }
  }
  // We don't need this when working within Svelte code, but for compatibility of people using this outside of Svelte
  // and setting attributes through setAttribute etc, this is helpful
  /**
   * @param {string} attr
   * @param {string} _oldValue
   * @param {string} newValue
   */
  attributeChangedCallback(e, t, r) {
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = Tr(e, r, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
  }
  disconnectedCallback() {
    this.$$cn = !1, Promise.resolve().then(() => {
      !this.$$cn && this.$$c && (this.$$c.$destroy(), this.$$me(), this.$$c = void 0);
    });
  }
  /**
   * @param {string} attribute_name
   */
  $$g_p(e) {
    return Rr(this.$$p_d).find(
      (t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e
    ) || e;
  }
});
function Tr(e, t, r, n) {
  const i = r[e]?.type;
  if (t = i === "Boolean" && typeof t != "boolean" ? t != null : t, !n || !r[e])
    return t;
  if (n === "toAttribute")
    switch (i) {
      case "Object":
      case "Array":
        return t == null ? null : JSON.stringify(t);
      case "Boolean":
        return t ? "" : null;
      case "Number":
        return t ?? null;
      default:
        return t;
    }
  else
    switch (i) {
      case "Object":
      case "Array":
        return t && JSON.parse(t);
      case "Boolean":
        return t;
      // conversion already handled above
      case "Number":
        return t != null ? +t : t;
      default:
        return t;
    }
}
function wo(e) {
  const t = {};
  return e.childNodes.forEach((r) => {
    t[
      /** @type {Element} node */
      r.slot || "default"
    ] = !0;
  }), t;
}
function Cs(e, t, r, n, i, s) {
  let a = class extends Rs {
    constructor() {
      super(e, r, i), this.$$p_d = t;
    }
    static get observedAttributes() {
      return Rr(t).map(
        (l) => (t[l].attribute || l).toLowerCase()
      );
    }
  };
  return Rr(t).forEach((l) => {
    ir(a.prototype, l, {
      get() {
        return this.$$c && l in this.$$c ? this.$$c[l] : this.$$d[l];
      },
      set(f) {
        f = Tr(l, f, t), this.$$d[l] = f;
        var u = this.$$c;
        if (u) {
          var o = ct(u, l)?.get;
          o ? u[l] = f : u.$set({ [l]: f });
        }
      }
    });
  }), n.forEach((l) => {
    ir(a.prototype, l, {
      get() {
        return this.$$c?.[l];
      }
    });
  }), s && (a = s(a)), e.element = /** @type {any} */
  a, a;
}
class $t extends Error {
  status;
  retryAfterMs;
  constructor(t, r, n) {
    super(r), this.status = t, this.retryAfterMs = n;
  }
}
const bo = "nexos-unauthorized";
function To(e, t = Date.now()) {
  if (!e) return;
  const r = e.trim();
  if (/^\d+$/.test(r)) return Number(r) * 1e3;
  const n = Date.parse(r);
  return Number.isNaN(n) ? void 0 : Math.max(0, n - t);
}
function Ro(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) + (/[.!?]$/.test(e) ? "" : ".") : "";
}
const Co = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;
async function st(e, t, r) {
  if (!Co.test(e) || !t.startsWith("/"))
    throw new $t(0, "Die Adresse der Schnittstelle ist ungültig.");
  let n;
  try {
    n = await fetch(e + t, { method: "GET", credentials: "same-origin", signal: r });
  } catch (s) {
    throw r?.aborted ? s : new $t(0, "Keine Verbindung zum Server.");
  }
  let i = null;
  try {
    i = await n.json();
  } catch {
  }
  if (!n.ok) {
    const s = n.status === 401 ? "Die Sitzung ist abgelaufen. Bitte neu anmelden." : n.status === 429 ? "Zu viele Anfragen. Die Werte werden gleich erneut geladen." : typeof i?.error == "string" && i.error ? i.error : `Fehler ${n.status}`, a = n.status === 429 ? To(n.headers.get("Retry-After")) : void 0;
    throw new $t(n.status, Ro(s), a);
  }
  return i;
}
const xs = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
function At(e) {
  if (e == null || !Number.isFinite(e) || e < 0) return "–";
  const t = ["B", "KiB", "MiB", "GiB", "TiB"];
  let r = e, n = 0;
  for (; r >= 1024 && n < t.length - 1; )
    r /= 1024, n++;
  return `${n === 0 ? String(Math.round(r)) : xs.format(r)} ${t[n]}`;
}
function on(e) {
  return e == null || !Number.isFinite(e) ? "–" : `${xs.format(e)} %`;
}
function yn(e) {
  if (!e) return "–";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
}
function ys(e) {
  switch (e) {
    case "running":
      return { label: "Läuft", tone: "ok" };
    case "paused":
      return { label: "Pausiert", tone: "warn" };
    case "restarting":
      return { label: "Startet neu", tone: "warn" };
    case "removing":
      return { label: "Wird entfernt", tone: "warn" };
    case "created":
      return { label: "Erstellt", tone: "muted" };
    case "exited":
      return { label: "Beendet", tone: "muted" };
    case "dead":
      return { label: "Defekt", tone: "bad" };
    default:
      return { label: e || "Unbekannt", tone: "muted" };
  }
}
function Ns(e) {
  return e.publicPort ? `${e.ip ? e.ip + ":" : ""}${e.publicPort} → ${e.privatePort}/${e.type}` : `${e.privatePort}/${e.type}`;
}
const xo = "***";
function yo(e) {
  const t = e.indexOf("="), r = t < 0 ? e : e.slice(0, t), n = t < 0 ? "" : e.slice(t + 1);
  return { name: r, value: n, secret: n === xo };
}
function Ti(e) {
  return e == null || !Number.isFinite(e) ? 0 : Math.max(0, Math.min(100, e));
}
const No = () => ({
  setTimeout: (e, t) => globalThis.setTimeout(e, t),
  clearTimeout: (e) => globalThis.clearTimeout(e),
  isHidden: () => document.hidden,
  onVisibility: (e) => (document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e))
});
function Do(e) {
  const t = e?.status;
  return typeof t == "number" ? t : 0;
}
function Ao(e) {
  const t = e?.retryAfterMs;
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? t : void 0;
}
function Fo(e) {
  const t = e.deps;
  let r = !1, n = !1, i, s = null;
  const a = () => {
    i !== void 0 && t.clearTimeout(i), i = void 0;
  }, l = (h) => {
    a(), !(r || t.isHidden()) && (i = t.setTimeout(() => {
      i = void 0, u();
    }, h));
  }, f = (h) => {
    r = !0, a(), c(), e.onstop(h);
  }, u = async () => {
    if (r || n || t.isHidden()) return;
    n = !0, s = new AbortController();
    const h = s, E = t.setTimeout(() => h.abort(), e.timeoutMs);
    let T = e.intervalMs;
    try {
      await e.request(h.signal);
    } catch (F) {
      if (r) return;
      const _ = Do(F);
      if (_ === 401 || _ === 403) {
        e.onerror(F), f(_);
        return;
      }
      _ === 429 && (T = Ao(F) ?? e.intervalMs), e.onerror(F);
    } finally {
      t.clearTimeout(E), n = !1, s === h && (s = null);
    }
    l(T);
  }, o = () => {
    r || (t.isHidden() ? a() : !n && i === void 0 && u());
  }, c = t.onVisibility(o);
  return u(), () => {
    r = !0, a(), s?.abort(), c();
  };
}
var un = /* @__PURE__ */ x('<p class="muted" role="status">Lädt …</p>'), Ri = /* @__PURE__ */ x('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), So = /* @__PURE__ */ x('<span class="badge warn">Ja, voller Zugriff auf den Server</span>'), ko = /* @__PURE__ */ x('<div class="meters"><div><div class="row"><span>Prozessor</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div> <div><div class="row"><span>Arbeitsspeicher</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div></div> <dl class="kv"><dt>Netzwerk empfangen</dt><dd> </dd> <dt>Netzwerk gesendet</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl> <p class="muted small">Wird alle 5 Sekunden aktualisiert.</p>', 1), Oo = /* @__PURE__ */ x('<p class="alert" role="alert"> </p>'), $o = /* @__PURE__ */ x('<section class="panel"><h3>Auslastung</h3> <!></section>'), Io = /* @__PURE__ */ x('<p class="muted">Keine Ports veröffentlicht.</p>'), Lo = /* @__PURE__ */ x('<li class="mono"> </li>'), Ci = /* @__PURE__ */ x('<ul class="list"></ul>'), Mo = /* @__PURE__ */ x('<p class="muted">Mit keinem Netzwerk verbunden.</p>'), Yo = /* @__PURE__ */ x('<span class="mono muted"> </span>'), Bo = /* @__PURE__ */ x("<li> <!></li>"), Po = /* @__PURE__ */ x('<p class="muted">Keine Einhängungen.</p>'), Vo = /* @__PURE__ */ x('<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td></tr>'), zo = /* @__PURE__ */ x('<div class="table-wrap"><table><thead><tr><th>Art</th><th>Quelle</th><th>Ziel im Container</th><th>Zugriff</th></tr></thead><tbody></tbody></table></div>'), Ho = /* @__PURE__ */ x('<p class="muted">Keine Umgebungsvariablen gesetzt.</p>'), Uo = /* @__PURE__ */ x('<span class="badge muted">verborgen</span>'), Go = /* @__PURE__ */ x('<dt class="mono"> </dt> <dd class="mono"> <!></dd>', 1), qo = /* @__PURE__ */ x('<dl class="kv"></dl> <p class="muted small">Werte, die der Server als geheim erkennt, werden durch *** ersetzt.</p>', 1), Ko = /* @__PURE__ */ x('<section class="panel"><h2 class="detail-title"> <span> </span></h2> <dl class="kv"><dt>Image</dt><dd> </dd> <dt>Kennung</dt><dd class="mono"> </dd> <dt>Erstellt</dt><dd> </dd> <dt>Neustart-Richtlinie</dt><dd> </dd> <dt>Netzwerkmodus</dt><dd> </dd> <dt>Privilegiert</dt><dd><!></dd></dl></section> <!> <section class="panel"><h3>Ports</h3> <!></section> <section class="panel"><h3>Netzwerke</h3> <!></section> <section class="panel"><h3>Einhängungen</h3> <!></section> <section class="panel"><h3>Grenzen</h3> <dl class="kv"><dt>Arbeitsspeicher</dt><dd> </dd> <dt>Prozessorkerne</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl></section> <section class="panel"><h3>Umgebungsvariablen</h3> <!></section>', 1), jo = /* @__PURE__ */ x('<p class="muted small">Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>'), Wo = /* @__PURE__ */ x('<p class="muted">Das Protokoll ist leer.</p>'), Zo = /* @__PURE__ */ x('<pre class="log" tabindex="0" aria-label="Protokoll des Containers"> </pre>'), Jo = /* @__PURE__ */ x("<!> <!>", 1), Xo = /* @__PURE__ */ x('<div class="bar start"><button class="btn" type="button">← Zurück zur Liste</button> <button class="btn" type="button">Aktualisieren</button></div> <!> <!> <section class="panel"><div class="row"><h3>Protokoll</h3> <label class="tail">Letzte Zeilen <select><option>100</option><option>200</option><option>500</option><option>1000</option></select></label></div> <!></section>', 1);
function Ds(e, t) {
  Sn(t, !0);
  let r = Xt(t, "apiBase"), n = Xt(t, "id"), i = Xt(t, "onback"), s = Xt(t, "onunauthorized", 7, () => {
  }), a = /* @__PURE__ */ K(null), l = /* @__PURE__ */ K("loading"), f = /* @__PURE__ */ K(""), u = /* @__PURE__ */ K(0), o = /* @__PURE__ */ K(null), c = /* @__PURE__ */ K(""), h = /* @__PURE__ */ K(200), E = /* @__PURE__ */ K(null), T = /* @__PURE__ */ K("loading"), F = /* @__PURE__ */ K(""), _ = /* @__PURE__ */ K(0);
  const k = (w, y) => (w instanceof $t && w.status === 401 && s()(), w instanceof $t ? w.message : y);
  br(() => {
    const w = r(), y = n();
    d(u);
    const N = new AbortController();
    return L(l, "loading"), L(f, ""), st(w, `/containers/${encodeURIComponent(y)}`, N.signal).then((O) => {
      L(a, O, !0), L(l, "ready");
    }).catch((O) => {
      N.signal.aborted || (L(f, k(O, "Der Container konnte nicht geladen werden."), !0), L(l, "error"));
    }), () => N.abort();
  }), br(() => {
    const w = r(), y = n();
    if (!(d(a)?.state === "running")) {
      L(o, null), L(c, "");
      return;
    }
    return Fo({
      intervalMs: 5e3,
      timeoutMs: 4e3,
      deps: No(),
      request: async (O) => {
        L(o, await st(w, `/containers/${encodeURIComponent(y)}/stats`, O), !0), L(c, "");
      },
      onerror: (O) => {
        L(c, k(O, "Die Auslastung konnte nicht geladen werden."), !0);
      },
      onstop: () => {
      }
    });
  }), br(() => {
    const w = r(), y = n(), N = d(h);
    d(_);
    const O = new AbortController();
    return L(T, "loading"), L(F, ""), st(w, `/containers/${encodeURIComponent(y)}/logs?tail=${N}`, O.signal).then((H) => {
      L(E, H, !0), L(T, "ready");
    }).catch((H) => {
      O.signal.aborted || (L(F, k(H, "Das Protokoll konnte nicht geladen werden."), !0), L(T, "error"));
    }), () => O.abort();
  });
  const C = /* @__PURE__ */ wr(() => d(a) ? ys(d(a).state) : null), S = /* @__PURE__ */ wr(() => (d(a)?.env ?? []).map(yo)), D = (w, y) => !w || w <= 0 ? "unbegrenzt" : y(w);
  var Ye = {
    get apiBase() {
      return r();
    },
    set apiBase(w) {
      r(w), Bt();
    },
    get id() {
      return n();
    },
    set id(w) {
      n(w), Bt();
    },
    get onback() {
      return i();
    },
    set onback(w) {
      i(w), Bt();
    },
    get onunauthorized() {
      return s();
    },
    set onunauthorized(w = () => {
    }) {
      s(w), Bt();
    }
  }, q = Xo(), z = Ge(q), $ = m(z), re = v($, 2);
  p(z);
  var oe = v(z, 2);
  {
    var ne = (w) => {
      var y = un();
      g(w, y);
    }, Te = (w) => {
      var y = Ri(), N = m(y), O = R(N, !0), H = v(N, 2);
      p(y), ee(() => b(O, d(f))), _t("click", H, () => Yt(u)), g(w, y);
    };
    Q(oe, (w) => {
      d(l) === "loading" && !d(a) ? w(ne) : d(l) === "error" && w(Te, 1);
    });
  }
  var ue = v(oe, 2);
  {
    var rt = (w) => {
      var y = Ko(), N = Ge(y), O = m(N), H = m(O), ce = v(H), xe = R(ce, !0);
      p(O);
      var he = v(O, 2), J = v(m(he)), ve = R(J, !0), pe = v(J, 3), He = R(pe, !0), _e = v(pe, 3), fe = R(_e, !0), Ee = v(_e, 3), ke = R(Ee, !0), ut = v(Ee, 3), Ct = R(ut, !0), X = v(ut, 3), de = m(X);
      {
        var xt = (A) => {
          var V = So();
          g(A, V);
        }, Gr = (A) => {
          var V = bn("Nein");
          g(A, V);
        };
        Q(de, (A) => {
          d(a).privileged ? A(xt) : A(Gr, -1);
        });
      }
      p(X), p(he), p(N);
      var vr = v(N, 2);
      {
        var _r = (A) => {
          var V = $o(), Oe = v(m(V), 2);
          {
            var ye = (le) => {
              var De = ko(), Ae = Ge(De), Be = m(Ae), nt = m(Be), Lt = v(m(nt)), yt = R(Lt, !0);
              p(nt);
              var Nt = v(nt, 2), Wr = m(Nt);
              let jn;
              p(Nt), p(Be);
              var Wn = v(Be, 2), Zr = m(Wn), Gs = v(m(Zr)), qs = R(Gs);
              p(Zr);
              var Jr = v(Zr, 2), Ks = m(Jr);
              let Zn;
              p(Jr), p(Wn), p(Ae);
              var Jn = v(Ae, 2), Xn = v(m(Jn)), js = R(Xn, !0), Qn = v(Xn, 3), Ws = R(Qn, !0), Zs = v(Qn, 3), Js = R(Zs, !0);
              p(Jn), ft(2), ee(
                (Xs, Qs, ea, ta, ra, na, ia, sa, aa) => {
                  b(yt, Xs), xn(Nt, "aria-label", Qs), jn = wi(Wr, "", jn, { width: ea }), b(qs, `${ta ?? ""}${ra ?? ""}`), xn(Jr, "aria-label", na), Zn = wi(Ks, "", Zn, { width: ia }), b(js, sa), b(Ws, aa), b(Js, d(o).pids);
                },
                [
                  () => on(d(o).cpuPercent),
                  () => "Prozessor " + on(d(o).cpuPercent),
                  () => Ti(d(o).cpuPercent) + "%",
                  () => At(d(o).memoryBytes),
                  () => d(o).memoryLimitBytes > 0 ? " von " + At(d(o).memoryLimitBytes) : "",
                  () => "Arbeitsspeicher " + on(d(o).memoryPercent),
                  () => Ti(d(o).memoryPercent) + "%",
                  () => At(d(o).networkRxBytes),
                  () => At(d(o).networkTxBytes)
                ]
              ), g(le, De);
            }, Ne = (le) => {
              var De = Oo(), Ae = R(De, !0);
              ee(() => b(Ae, d(c))), g(le, De);
            }, me = (le) => {
              var De = un();
              g(le, De);
            };
            Q(Oe, (le) => {
              d(o) ? le(ye) : d(c) ? le(Ne, 1) : le(me, -1);
            });
          }
          p(V), g(A, V);
        };
        Q(vr, (A) => {
          d(a).state === "running" && A(_r);
        });
      }
      var Kt = v(vr, 2), As = v(m(Kt), 2);
      {
        var Fs = (A) => {
          var V = Io();
          g(A, V);
        }, Ss = (A) => {
          var V = Ci();
          $e(V, 21, () => d(a).ports ?? [], ht, (Oe, ye) => {
            var Ne = Lo(), me = R(Ne, !0);
            ee((le) => b(me, le), [() => Ns(d(ye))]), g(Oe, Ne);
          }), p(V), g(A, V);
        };
        Q(As, (A) => {
          (d(a).ports ?? []).length === 0 ? A(Fs) : A(Ss, -1);
        });
      }
      p(Kt);
      var qr = v(Kt, 2), ks = v(m(qr), 2);
      {
        var Os = (A) => {
          var V = Mo();
          g(A, V);
        }, $s = (A) => {
          var V = Ci();
          $e(V, 21, () => d(a).networks ?? [], ht, (Oe, ye) => {
            var Ne = Bo(), me = m(Ne, !0), le = v(me);
            {
              var De = (Ae) => {
                var Be = Yo(), nt = R(Be);
                ee(() => b(nt, `(${d(ye).ip ?? ""})`)), g(Ae, Be);
              };
              Q(le, (Ae) => {
                d(ye).ip && Ae(De);
              });
            }
            p(Ne), ee(() => b(me, d(ye).name)), g(Oe, Ne);
          }), p(V), g(A, V);
        };
        Q(ks, (A) => {
          (d(a).networks ?? []).length === 0 ? A(Os) : A($s, -1);
        });
      }
      p(qr);
      var Kr = v(qr, 2), Is = v(m(Kr), 2);
      {
        var Ls = (A) => {
          var V = Po();
          g(A, V);
        }, Ms = (A) => {
          var V = zo(), Oe = m(V), ye = v(m(Oe));
          $e(ye, 21, () => d(a).mounts ?? [], ht, (Ne, me) => {
            var le = Vo(), De = m(le), Ae = R(De, !0), Be = v(De), nt = R(Be, !0), Lt = v(Be), yt = R(Lt, !0), Nt = v(Lt), Wr = R(Nt, !0);
            p(le), ee(() => {
              b(Ae, d(me).type), b(nt, d(me).name || d(me).source), b(yt, d(me).destination), b(Wr, d(me).rw ? "Lesen und Schreiben" : "Nur lesen");
            }), g(Ne, le);
          }), p(ye), p(Oe), p(V), g(A, V);
        };
        Q(Is, (A) => {
          (d(a).mounts ?? []).length === 0 ? A(Ls) : A(Ms, -1);
        });
      }
      p(Kr);
      var jr = v(Kr, 2), Un = v(m(jr), 2), Gn = v(m(Un)), Ys = R(Gn, !0), qn = v(Gn, 3), Bs = R(qn, !0), Ps = v(qn, 3), Vs = R(Ps, !0);
      p(Un), p(jr);
      var Kn = v(jr, 2), zs = v(m(Kn), 2);
      {
        var Hs = (A) => {
          var V = Ho();
          g(A, V);
        }, Us = (A) => {
          var V = qo(), Oe = Ge(V);
          $e(Oe, 21, () => d(S), ht, (ye, Ne) => {
            var me = Go(), le = Ge(me), De = R(le, !0), Ae = v(le, 2), Be = m(Ae, !0), nt = v(Be);
            {
              var Lt = (yt) => {
                var Nt = Uo();
                g(yt, Nt);
              };
              Q(nt, (yt) => {
                d(Ne).secret && yt(Lt);
              });
            }
            p(Ae), ee(() => {
              b(De, d(Ne).name), b(Be, d(Ne).value);
            }), g(ye, me);
          }), p(Oe), ft(2), g(A, V);
        };
        Q(zs, (A) => {
          d(S).length === 0 ? A(Hs) : A(Us, -1);
        });
      }
      p(Kn), ee(
        (A, V, Oe, ye) => {
          b(H, `${d(a).name ?? ""} `), Cn(ce, 1, `badge ${d(C).tone ?? ""}`), b(xe, d(C).label), b(ve, d(a).image), b(He, d(a).id), b(fe, A), b(ke, d(a).restartPolicy || "keine"), b(Ct, d(a).networkMode || "–"), b(Ys, V), b(Bs, Oe), b(Vs, ye);
        },
        [
          () => yn(d(a).created),
          () => D(d(a).limits?.memoryBytes, At),
          () => D(d(a).limits?.cpus, (A) => String(A).replace(".", ",")),
          () => D(d(a).limits?.pidsLimit, String)
        ]
      ), g(w, y);
    };
    Q(ue, (w) => {
      d(a) && d(C) && w(rt);
    });
  }
  var Se = v(ue, 2), Re = m(Se), Rt = v(m(Re), 2), je = v(m(Rt)), B = m(je);
  B.value = B.__value = 100;
  var I = v(B);
  I.value = I.__value = 200;
  var W = v(I);
  W.value = W.__value = 500;
  var ae = v(W);
  ae.value = ae.__value = 1e3, p(je), uo(je), p(Rt), p(Re);
  var ge = v(Re, 2);
  {
    var G = (w) => {
      var y = un();
      g(w, y);
    }, Z = (w) => {
      var y = Ri(), N = m(y), O = R(N, !0), H = v(N, 2);
      p(y), ee(() => b(O, d(F))), _t("click", H, () => Yt(_)), g(w, y);
    }, Ce = (w) => {
      var y = Jo(), N = Ge(y);
      {
        var O = (J) => {
          var ve = jo();
          g(J, ve);
        };
        Q(N, (J) => {
          d(E).truncated && J(O);
        });
      }
      var H = v(N, 2);
      {
        var ce = (J) => {
          var ve = Wo();
          g(J, ve);
        }, xe = /* @__PURE__ */ wr(() => d(E).text.trim() === ""), he = (J) => {
          var ve = Zo(), pe = R(ve, !0);
          ee(() => b(pe, d(E).text)), g(J, ve);
        };
        Q(H, (J) => {
          d(xe) ? J(ce) : J(he, -1);
        });
      }
      g(w, y);
    };
    Q(ge, (w) => {
      d(T) === "loading" && !d(E) ? w(G) : d(T) === "error" ? w(Z, 1) : d(E) && w(Ce, 2);
    });
  }
  return p(Se), _t("click", $, function(...w) {
    i()?.apply(this, w);
  }), _t("click", re, () => {
    Yt(u), Yt(_);
  }), fo(je, () => d(h), (w) => L(h, w)), g(e, q), kn(Ye);
}
gs(["click"]);
Cs(Ds, { apiBase: {}, id: {}, onback: {}, onunauthorized: {} }, [], [], { mode: "open" });
var Qo = /* @__PURE__ */ x('<p class="muted">Keine Container vorhanden.</p>'), fn = /* @__PURE__ */ x("<div> </div>"), eu = /* @__PURE__ */ x('<tr><td><button class="link" type="button"> </button></td><td class="mono"> </td><td><span> </span></td><td> </td><td class="mono"></td></tr>'), tu = /* @__PURE__ */ x('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Image</th><th>Zustand</th><th>Status</th><th>Ports</th></tr></thead><tbody></tbody></table></div>'), ru = /* @__PURE__ */ x('<button type="button"> </button>'), nu = /* @__PURE__ */ x('<p class="muted" role="status">Lädt …</p>'), iu = /* @__PURE__ */ x('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), su = /* @__PURE__ */ x('<section class="cards" aria-label="Zusammenfassung"><div class="card"><span class="num"> </span><span>laufen</span></div> <div class="card"><span class="num"> </span><span>pausiert</span></div> <div class="card"><span class="num"> </span><span>beendet</span></div> <div class="card"><span class="num"> </span><span>Images</span></div></section> <section class="panel"><h3>Docker auf diesem Server</h3> <dl class="kv"><dt>Name</dt><dd> </dd> <dt>Version</dt><dd> </dd> <dt>Speichertreiber</dt><dd> </dd> <dt>Datenverzeichnis</dt><dd class="mono"> </dd> <dt>Container gesamt</dt><dd> </dd></dl></section> <section class="panel"><h3>Container</h3> <!></section>', 1), gr = /* @__PURE__ */ x('<section class="panel"><!></section>'), au = /* @__PURE__ */ x('<p class="muted">Keine Images vorhanden.</p>'), lu = /* @__PURE__ */ x('<span class="muted">ohne Bezeichnung</span>'), ou = /* @__PURE__ */ x('<span class="badge ok">In Benutzung</span>'), uu = /* @__PURE__ */ x('<span class="badge muted">Ungenutzt</span>'), fu = /* @__PURE__ */ x('<tr><td><!><div class="mono muted"> </div></td><td> </td><td> </td><td><!></td></tr>'), du = /* @__PURE__ */ x('<div class="table-wrap"><table><thead><tr><th>Bezeichnung</th><th>Größe</th><th>Erstellt</th><th>Verwendung</th></tr></thead><tbody></tbody></table></div>'), cu = /* @__PURE__ */ x('<p class="muted">Keine Netzwerke vorhanden.</p>'), vu = /* @__PURE__ */ x('<span class="muted"> </span>'), _u = /* @__PURE__ */ x("<div> <!></div>"), hu = /* @__PURE__ */ x('<span class="muted">keine</span>'), pu = /* @__PURE__ */ x('<tr><td> <div class="mono muted"> </div></td><td> </td><td class="mono"></td><td></td></tr>'), Eu = /* @__PURE__ */ x('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Adressbereich</th><th>Container</th></tr></thead><tbody></tbody></table></div>'), gu = /* @__PURE__ */ x('<p class="muted">Keine Volumes vorhanden.</p>'), mu = /* @__PURE__ */ x('<tr><td class="mono"> </td><td> </td><td class="mono"> </td><td> </td><td> </td></tr>'), wu = /* @__PURE__ */ x('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Pfad auf dem Server</th><th>Größe</th><th>Erstellt</th></tr></thead><tbody></tbody></table></div>'), bu = /* @__PURE__ */ x('<div class="bar"><div class="tabs" role="group" aria-label="Bereiche von Docker"></div> <button class="btn" type="button">Aktualisieren</button></div> <!>', 1);
function Tu(e, t) {
  Sn(t, !0);
  const r = (q) => {
    var z = an(), $ = Ge(z);
    {
      var re = (ne) => {
        var Te = Qo();
        g(ne, Te);
      }, oe = (ne) => {
        var Te = tu(), ue = m(Te), rt = v(m(ue));
        $e(rt, 21, () => d(c), (Se) => Se.idFull || Se.id, (Se, Re) => {
          const Rt = /* @__PURE__ */ wr(() => ys(d(Re).state));
          var je = eu(), B = m(je), I = m(B), W = R(I, !0);
          p(B);
          var ae = v(B), ge = R(ae, !0), G = v(ae), Z = m(G), Ce = R(Z, !0);
          p(G);
          var w = v(G), y = R(w, !0), N = v(w);
          $e(
            N,
            21,
            () => d(Re).ports ?? [],
            ht,
            (O, H) => {
              var ce = fn(), xe = R(ce, !0);
              ee((he) => b(xe, he), [() => Ns(d(H))]), g(O, ce);
            },
            (O) => {
              ft();
              var H = bn("–");
              g(O, H);
            }
          ), p(N), p(je), ee(() => {
            b(W, d(Re).name), b(ge, d(Re).image), Cn(Z, 1, `badge ${d(Rt).tone ?? ""}`), b(Ce, d(Rt).label), b(y, d(Re).status);
          }), _t("click", I, () => _(d(Re))), g(Se, je);
        }), p(rt), p(ue), p(Te), g(ne, Te);
      };
      Q($, (ne) => {
        d(c).length === 0 ? ne(re) : ne(oe, -1);
      });
    }
    g(q, z);
  };
  let n = Xt(t, "apiBase", 7, "/api/v1/plugins/docker");
  const i = [
    { id: "overview", label: "Übersicht" },
    { id: "containers", label: "Container" },
    { id: "images", label: "Images" },
    { id: "networks", label: "Netzwerke" },
    { id: "volumes", label: "Volumes" }
  ];
  let s = /* @__PURE__ */ K("overview"), a = /* @__PURE__ */ K(null), l = /* @__PURE__ */ K("loading"), f = /* @__PURE__ */ K(""), u = /* @__PURE__ */ K(0), o = /* @__PURE__ */ K(null), c = /* @__PURE__ */ K(We([])), h = /* @__PURE__ */ K(We([])), E = /* @__PURE__ */ K(We([])), T = /* @__PURE__ */ K(We([]));
  br(() => {
    const q = d(s), z = n();
    d(u);
    const $ = new AbortController();
    return L(l, "loading"), L(f, ""), (async () => {
      try {
        if (q === "overview") {
          const [re, oe] = await Promise.all([
            st(z, "/info", $.signal),
            st(z, "/containers", $.signal)
          ]);
          L(o, re, !0), L(c, oe ?? [], !0);
        } else q === "containers" ? L(c, await st(z, "/containers", $.signal) ?? [], !0) : q === "images" ? L(h, await st(z, "/images", $.signal) ?? [], !0) : q === "networks" ? L(E, await st(z, "/networks", $.signal) ?? [], !0) : L(T, await st(z, "/volumes", $.signal) ?? [], !0);
        L(l, "ready");
      } catch (re) {
        if ($.signal.aborted) return;
        re instanceof $t && re.status === 401 && F(), L(f, re instanceof $t ? re.message : "Die Daten konnten nicht geladen werden.", !0), L(l, "error");
      }
    })(), () => $.abort();
  });
  function F() {
    t.$$host.dispatchEvent(new CustomEvent(bo, { bubbles: !0, composed: !0 }));
  }
  function _(q) {
    L(a, q.idFull || q.id, !0);
  }
  var k = {
    get apiBase() {
      return n();
    },
    set apiBase(q = "/api/v1/plugins/docker") {
      n(q), Bt();
    }
  }, C = an(), S = Ge(C);
  {
    var D = (q) => {
      Ds(q, {
        get apiBase() {
          return n();
        },
        get id() {
          return d(a);
        },
        onback: () => L(a, null),
        onunauthorized: F
      });
    }, Ye = (q) => {
      var z = bu(), $ = Ge(z), re = m($);
      $e(re, 21, () => i, (B) => B.id, (B, I) => {
        var W = ru();
        let ae;
        var ge = R(W, !0);
        ee(() => {
          ae = Cn(W, 1, "tab", null, ae, { active: d(s) === d(I).id }), xn(W, "aria-pressed", d(s) === d(I).id), b(ge, d(I).label);
        }), _t("click", W, () => L(s, d(I).id, !0)), g(B, W);
      }), p(re);
      var oe = v(re, 2);
      p($);
      var ne = v($, 2);
      {
        var Te = (B) => {
          var I = nu();
          g(B, I);
        }, ue = (B) => {
          var I = iu(), W = m(I), ae = R(W, !0), ge = v(W, 2);
          p(I), ee(() => b(ae, d(f))), _t("click", ge, () => Yt(u)), g(B, I);
        }, rt = (B) => {
          var I = su(), W = Ge(I), ae = m(W), ge = m(ae), G = R(ge, !0);
          ft(), p(ae);
          var Z = v(ae, 2), Ce = m(Z), w = R(Ce, !0);
          ft(), p(Z);
          var y = v(Z, 2), N = m(y), O = R(N, !0);
          ft(), p(y);
          var H = v(y, 2), ce = m(H), xe = R(ce, !0);
          ft(), p(H), p(W);
          var he = v(W, 2), J = v(m(he), 2), ve = v(m(J)), pe = R(ve, !0), He = v(ve, 3), _e = R(He, !0), fe = v(He, 3), Ee = R(fe, !0), ke = v(fe, 3), ut = R(ke, !0), Ct = v(ke, 3), X = R(Ct, !0);
          p(J), p(he);
          var de = v(he, 2), xt = v(m(de), 2);
          r(xt), p(de), ee(() => {
            b(G, d(o).containers.running), b(w, d(o).containers.paused), b(O, d(o).containers.stopped), b(xe, d(o).images), b(pe, d(o).name), b(_e, d(o).version), b(Ee, d(o).storageDriver), b(ut, d(o).rootDir), b(X, d(o).containers.total);
          }), g(B, I);
        }, Se = (B) => {
          var I = gr(), W = m(I);
          r(W), p(I), g(B, I);
        }, Re = (B) => {
          var I = gr(), W = m(I);
          {
            var ae = (G) => {
              var Z = au();
              g(G, Z);
            }, ge = (G) => {
              var Z = du(), Ce = m(Z), w = v(m(Ce));
              $e(w, 21, () => d(h), (y) => y.idFull || y.id, (y, N) => {
                var O = fu(), H = m(O), ce = m(H);
                {
                  var xe = (X) => {
                    var de = an(), xt = Ge(de);
                    $e(xt, 17, () => d(N).tags ?? [], ht, (Gr, vr) => {
                      var _r = fn(), Kt = R(_r, !0);
                      ee(() => b(Kt, d(vr))), g(Gr, _r);
                    }), g(X, de);
                  }, he = (X) => {
                    var de = lu();
                    g(X, de);
                  };
                  Q(ce, (X) => {
                    (d(N).tags ?? []).length > 0 ? X(xe) : X(he, -1);
                  });
                }
                var J = v(ce), ve = R(J, !0);
                p(H);
                var pe = v(H), He = R(pe, !0), _e = v(pe), fe = R(_e, !0), Ee = v(_e), ke = m(Ee);
                {
                  var ut = (X) => {
                    var de = ou();
                    g(X, de);
                  }, Ct = (X) => {
                    var de = uu();
                    g(X, de);
                  };
                  Q(ke, (X) => {
                    d(N).inUse ? X(ut) : X(Ct, -1);
                  });
                }
                p(Ee), p(O), ee(
                  (X, de) => {
                    b(ve, d(N).id), b(He, X), b(fe, de);
                  },
                  [
                    () => At(d(N).sizeBytes),
                    () => yn(d(N).created)
                  ]
                ), g(y, O);
              }), p(w), p(Ce), p(Z), g(G, Z);
            };
            Q(W, (G) => {
              d(h).length === 0 ? G(ae) : G(ge, -1);
            });
          }
          p(I), g(B, I);
        }, Rt = (B) => {
          var I = gr(), W = m(I);
          {
            var ae = (G) => {
              var Z = cu();
              g(G, Z);
            }, ge = (G) => {
              var Z = Eu(), Ce = m(Z), w = v(m(Ce));
              $e(w, 21, () => d(E), (y) => y.idFull || y.id, (y, N) => {
                var O = pu(), H = m(O), ce = m(H, !0), xe = v(ce), he = R(xe, !0);
                p(H);
                var J = v(H), ve = R(J, !0), pe = v(J);
                $e(
                  pe,
                  21,
                  () => d(N).subnets ?? [],
                  ht,
                  (_e, fe) => {
                    var Ee = _u(), ke = m(Ee, !0), ut = v(ke);
                    {
                      var Ct = (X) => {
                        var de = vu(), xt = R(de);
                        ee(() => b(xt, `(Gateway ${d(fe).gateway ?? ""})`)), g(X, de);
                      };
                      Q(ut, (X) => {
                        d(fe).gateway && X(Ct);
                      });
                    }
                    p(Ee), ee(() => b(ke, d(fe).subnet)), g(_e, Ee);
                  },
                  (_e) => {
                    ft();
                    var fe = bn("–");
                    g(_e, fe);
                  }
                ), p(pe);
                var He = v(pe);
                $e(
                  He,
                  21,
                  () => d(N).containers ?? [],
                  ht,
                  (_e, fe) => {
                    var Ee = fn(), ke = R(Ee, !0);
                    ee(() => b(ke, d(fe).name)), g(_e, Ee);
                  },
                  (_e) => {
                    var fe = hu();
                    g(_e, fe);
                  }
                ), p(He), p(O), ee(() => {
                  b(ce, d(N).name), b(he, d(N).id), b(ve, d(N).driver);
                }), g(y, O);
              }), p(w), p(Ce), p(Z), g(G, Z);
            };
            Q(W, (G) => {
              d(E).length === 0 ? G(ae) : G(ge, -1);
            });
          }
          p(I), g(B, I);
        }, je = (B) => {
          var I = gr(), W = m(I);
          {
            var ae = (G) => {
              var Z = gu();
              g(G, Z);
            }, ge = (G) => {
              var Z = wu(), Ce = m(Z), w = v(m(Ce));
              $e(w, 21, () => d(T), (y) => y.name, (y, N) => {
                var O = mu(), H = m(O), ce = R(H, !0), xe = v(H), he = R(xe, !0), J = v(xe), ve = R(J, !0), pe = v(J), He = R(pe, !0), _e = v(pe), fe = R(_e, !0);
                p(O), ee(
                  (Ee, ke) => {
                    b(ce, d(N).name), b(he, d(N).driver), b(ve, d(N).mountpoint), b(He, Ee), b(fe, ke);
                  },
                  [
                    () => d(N).sizeBytes == null ? "nicht ermittelt" : At(d(N).sizeBytes),
                    () => yn(d(N).created)
                  ]
                ), g(y, O);
              }), p(w), p(Ce), p(Z), g(G, Z);
            };
            Q(W, (G) => {
              d(T).length === 0 ? G(ae) : G(ge, -1);
            });
          }
          p(I), g(B, I);
        };
        Q(ne, (B) => {
          d(l) === "loading" ? B(Te) : d(l) === "error" ? B(ue, 1) : d(s) === "overview" && d(o) ? B(rt, 2) : d(s) === "containers" ? B(Se, 3) : d(s) === "images" ? B(Re, 4) : d(s) === "networks" ? B(Rt, 5) : d(s) === "volumes" && B(je, 6);
        });
      }
      _t("click", oe, () => Yt(u)), g(q, z);
    };
    Q(S, (q) => {
      d(a) ? q(D) : q(Ye, -1);
    });
  }
  return g(e, C), kn(k);
}
gs(["click"]);
customElements.define("nexos-plugin-docker", Cs(Tu, { apiBase: {} }, [], [], { mode: "open" }, zl));
