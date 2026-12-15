const jt = /* @__PURE__ */ Symbol("$state"), Ts = /* @__PURE__ */ Symbol("component"), ia = /* @__PURE__ */ Symbol("legacy props"), Rs = /* @__PURE__ */ Symbol("attributes"), un = /* @__PURE__ */ Symbol("class"), fn = /* @__PURE__ */ Symbol("style"), vn = /* @__PURE__ */ Symbol("text"), pr = /* @__PURE__ */ Symbol("form reset");
const oa = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), ir = 3, or = 8, ua = 1, fa = 2, Cs = 4, va = 8, ca = 16, da = 1, Ns = "[", Ds = "[!", cn = "[?", Rn = "]", mt = {}, xe = /* @__PURE__ */ Symbol("uninitialized"), _a = "http://www.w3.org/1999/xhtml", As = !1;
function ha() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function kr(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function pa() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Ea() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let I = !1;
function Ze(e) {
  I = e;
}
let L;
function $e(e) {
  if (e === null)
    throw kr(), mt;
  return L = e;
}
function zr() {
  return $e(/* @__PURE__ */ tt(L));
}
function h(e) {
  if (I) {
    if (/* @__PURE__ */ tt(L) !== null)
      throw kr(), mt;
    L = e;
  }
}
function ft(e = 1) {
  if (I) {
    for (var t = e, r = L; t--; )
      r = /** @type {TemplateNode} */
      /* @__PURE__ */ tt(r);
    L = r;
  }
}
function dn(e = !0) {
  for (var t = 0, r = L; ; ) {
    if (rt(r) === or) {
      var n = zt(r) ?? "";
      if (n === Rn) {
        if (t === 0) return r;
        t -= 1;
      } else (n === Ns || n === Ds || // "[?" followed by the serialized error, for failed boundaries
      n.startsWith(cn) || // "[1", "[2", etc. for if blocks
      n[0] === "[" && !isNaN(Number(n.slice(1)))) && (t += 1);
    }
    var s = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ tt(r)
    );
    e && Vn(r), r = s;
  }
}
function Cn(e) {
  if (!e || rt(e) !== or)
    throw kr(), mt;
  return zt(e) ?? "";
}
var Or = Array.isArray, ga = Array.prototype.indexOf, Ht = Array.prototype.includes, $r = Array.from, wr = Object.keys, tr = Object.defineProperty, ct = Object.getOwnPropertyDescriptor, ma = Object.getOwnPropertyDescriptors, ba = Object.prototype, wa = Array.prototype, Fs = Object.getPrototypeOf, Qn = Object.isExtensible;
const ya = () => {
};
function xa(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Ta() {
  var e, t, r = new Promise((n, s) => {
    e = n, t = s;
  });
  return { promise: r, resolve: e, reject: t };
}
function Ra(e) {
  var t = G;
  if (t === null)
    return e;
  if ((t.f & 32768) === 0 && (t.f & 4) === 0)
    throw e;
  Ir(e, t);
}
function Ir(e, t) {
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
function Ca(e, t, r) {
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
function Ss() {
  throw new Error("https://svelte.dev/e/invalid_bundler_config");
}
function ka() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function za() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Oa() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function $a() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let Nn = !1, Ia = !1, Dn = !1, Ie = null;
function yr(e) {
  Ie = e;
}
function An(e, t = !1, r) {
  Ie = {
    p: Ie,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      G
    ),
    l: null
  };
}
function Fn(e) {
  var t = (
    /** @type {ComponentContext} */
    Ie
  ), r = t.e;
  if (r !== null) {
    t.e = null;
    for (var n of r)
      Ms(n);
  }
  return e !== void 0 && (t.x = e), t.i = !0, Ie = t.p, ks(e);
}
function ks(e = {}) {
  return tr(e, Ts, { value: !0 }), e;
}
function zs() {
  return !0;
}
let At = [];
function Os() {
  var e = At;
  At = [], xa(e);
}
function Sn(e) {
  if (At.length === 0 && !Zt) {
    var t = At;
    queueMicrotask(() => {
      t === At && Os();
    });
  }
  At.push(e);
}
function La() {
  for (; At.length > 0; )
    Os();
}
function $s(e) {
  return e === this.v;
}
function Ya(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Is(e) {
  return !Ya(e, this.v);
}
let Ls = null;
function Ba(e, t, r, n) {
  var s = t.map(Lr);
  {
    n(s);
    return;
  }
}
function Pa(e) {
  for (; e.merged !== null; ) e = e.merged;
  return e;
}
const Ma = -7169;
function Fe(e, t) {
  e.f = e.f & Ma | t;
}
function ur(e) {
  (e.f & 512) !== 0 || e.edges === null ? Fe(e, 1024) : Fe(e, 4096);
}
// @__NO_SIDE_EFFECTS__
function Lr(e) {
  var t = 2050;
  return G !== null && (G.f |= 524288), {
    ctx: Ie,
    deps: null,
    dv: null,
    edges: null,
    effects: null,
    equals: $s,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      xe
    ),
    wv: 0,
    parent: G,
    ac: null
  };
}
const es = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function Er(e) {
  const t = /* @__PURE__ */ Lr(e);
  return Ws(t), t;
}
// @__NO_SIDE_EFFECTS__
function Va(e) {
  const t = /* @__PURE__ */ Lr(e);
  return t.equals = Is, t;
}
function Ha(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var r = 0; r < t.length; r += 1)
      Ve(
        /** @type {Effect} */
        t[r]
      );
  }
}
function Yr(e) {
  var t = G, r = e.parent;
  if (!ot && r !== null && e.v !== xe && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & 24576) !== 0)
    return ha(), ur(e), e.v;
  bt(r);
  try {
    return Ha(e), Qs(e);
  } finally {
    bt(t);
  }
}
function rr(e) {
  var t = (
    /** @type {Derived} */
    e
  );
  if (Yn(t)) {
    var r = Te?.records, n = r?.get(t);
    n !== void 0 && Ar(n.deps, n.dv) ? (r.delete(t), rl(t, n)) : Yr(t);
  }
}
function xr(e) {
  var t = (
    /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
    Ft
  ), r = t.get(e);
  if (r !== void 0 || Me !== null && (e.f & 512) === 0 && (r = _i(e), r !== void 0))
    return r;
  var n = sr, s = (
    /** @type {Batch} */
    Te
  ), l = (
    /** @type {Map<Value, BatchValue>} */
    j.get(e)
  ), a = l ?? e, i = l === void 0 ? (e.f & 67108864) !== 0 : l.assigned, f = (
    /** @type {DerivedRecord | undefined} */
    s.get_record(e)
  );
  return i && !Ln((f ?? e).deps, a.wv) ? r = a : f !== void 0 && Ar(f.deps, f.dv) ? r = f : l === void 0 && !i && e.dv !== null && Ar(e.deps, e.dv) ? r = e : (Yr(e), r = /** @type {DerivedRecord | undefined} */
  s.records?.get(e) ?? e), (e.f & 512) !== 0 ? t.set(e, r) : Me !== null && hi(e, r, n), r;
}
function Ua(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & 134217728) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = ya), Bn(t), zn(t));
}
function Ys(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && lr(t);
}
function Tr(e, t) {
  var r = {
    f: 0,
    v: e,
    reactions: null,
    equals: $s,
    rv: 0,
    wv: 0
  };
  return r;
}
// @__NO_SIDE_EFFECTS__
function K(e, t) {
  const r = Tr(e);
  return Ws(r), r;
}
// @__NO_SIDE_EFFECTS__
function Bs(e, t = !1, r = !0) {
  const n = Tr(e);
  return t || (n.equals = Is), n;
}
function Wt(e) {
  P !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!qe || (P.f & 131072) !== 0) && zs() && (P.f & 4325394) !== 0 && (Je === null || !Je.has(e)) && Oa();
}
function $(e, t, r = !1) {
  return Wt(e), vt(e, t, r);
}
function vt(e, t, r = !1) {
  let n = r ? We(t) : t;
  return Rr(e, n, Xt);
}
function Ga(e, t) {
  return Wt(e), Rr(e, t, Xt);
}
function Rr(e, t, r = null) {
  var n = e.equals(t) && (e.f & 8388608) === 0, s = j?.get(e);
  if (!n || s !== void 0 && (s.e || !e.equals.call(s, t))) {
    var l = Ke.ensure();
    (e.f & 67110914) === 2050 && Yr(
      /** @type {Derived} */
      e
    ), l.capture(e, t, n, !1, r), G !== null && (G.f & 1024) !== 0 && (G.f & 96) === 0 && (Pe === null ? ci([e]) : Pe.push(e));
  } else ot && Ps(e);
  return t;
}
function It(e, t = 1) {
  var r = v(e), n = t === 1 ? r++ : r--;
  return Ga(e, r), n;
}
function ts(e) {
  vt(e, e.v + 1);
}
let pt = null, $t = null, te = null, cr = null, ne = null;
function _n(e) {
  ne = e;
}
function Cr(e) {
  var t = ne = {
    reverted_values: new Map(ne?.reverted_values),
    derived_cache: /* @__PURE__ */ new Map(),
    parent: ne
  };
  for (const [r, n] of e ?? []) t.reverted_values.set(r, n);
  return t;
}
function Ps(e) {
  for (var t = ne; t !== null; t = t.parent)
    t.reverted_values.delete(e), t.derived_cache.clear();
}
let j = null, Ft = null, Te = null, hn = null;
var Zr = /* @__PURE__ */ new Set();
let Zt = !1, Jt = null, Xt = null;
var rs = 0, Nt = null, Jr = 0;
let qa = 1, Xr = null, ns = 0;
const pn = [], Nr = [];
function Ka(e) {
  for (let t = Nr.length - 1; t >= 0; t--)
    e.wv >= Nr[t] && pn[t].push(e);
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
  #s = [];
  /**
   * A deferred that resolves when the batch is committed, used with `settled()`
   * TODO replace with Promise.withResolvers once supported widely enough
   * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
   */
  #l = null;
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
  #i = /* @__PURE__ */ new Set();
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
  #R = !1;
  #f = !1;
  constructor() {
    $t === null ? pt = $t = this : ($t.next = this, this.prev = $t), $t = this;
  }
  #d() {
    return !1;
  }
  /**
   * Whether `effect` is a branch that this batch skips, or that only exists offscreen for other batches
   * @param {Effect} effect
   */
  #v(t) {
    return this.#i.has(t) || (t.f & 33554432) !== 0 && !this.#u.has(t);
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
      if (this.#v(r)) return !0;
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
    this.#i.add(t), this.#u.delete(t);
  }
  /**
   * @param {Effect} effect
   */
  unskip_effect(t) {
    (this.#i.delete(t) || !this.#u.has(t) && ((t.f & 33554432) !== 0 || this.folded.some((r) => r.#i.has(t)))) && this.revalidate_branch(t), this.#u.add(t);
  }
  /**
   * Sync mode only (remove once non-async mode is removed)
   */
  get has_skipped_branches() {
    return this.#i.size > 0;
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
      (n & 24576) === 0 && !this.#v(r) && ((n & 131168) === 0 && r.fn !== null && this.schedule(r, 4096), this.revalidate_branch(r));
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
        for (var n = a, s = !1; n.parent !== null; ) {
          n = n.parent;
          var l = n.f;
          if ((l & 96) !== 0) {
            if (n.wv === t) {
              s = !0;
              break;
            }
            n.wv = t;
          }
        }
        s || r.push(n);
      }
    return this.#n = [], r;
  }
  #c() {
    for (var t = this; t !== null; )
      t = t.#b();
  }
  /**
   * Processes this batch and returns the batch that needs to be processed next, if any
   * @returns {Batch | null}
   */
  #b() {
    if (te = cr = this, this.#s.length > 0) {
      for (const x of this.#s) {
        var t = this.#t.get(x) ?? 0;
        t <= 1 ? this.#t.delete(x) : this.#t.set(x, t - 1);
      }
      this.#s.length = 0;
    }
    if (ne?.derived_cache.clear(), this.started = !0, Xr = this.id, this.#a.size > 0) {
      for (const [x, D] of this.#a) this.#m(x, D);
      this.#a.clear();
    }
    this.activate();
    for (var r = Jt = [], n = [], s = Xt = [], l = ns + 1; this.#n.length > 0; ) {
      rs++ > 1e3 && (this.#_(), Za());
      var a = ++ns, i = this.#h(a);
      pn.push(i), Nr.push(a);
      try {
        for (let x = 0; x < i.length; x++) {
          var f = i[x];
          (f.f & 16384) === 0 && this.#E(f, r, n, a);
        }
      } catch (x) {
        const D = this.#d();
        if (D)
          this.#o(n), this.#o(r), this.#o(this.#n), this.#o(s);
        else {
          for (const S of this.#n)
            Fe(S, 1024);
          for (const S of s)
            Fe(S, 1024);
        }
        this.#n = [];
        for (const S of i)
          En(S, 0);
        throw D || this.discard(), x;
      } finally {
        pn.pop(), Nr.pop();
      }
      if (this.#n.length > 0) {
        for (const x of n) this.#n.push(x);
        for (const x of r) this.#n.push(x);
        n.length = 0, r.length = 0;
      }
    }
    if (te = null, s.length > 0) {
      var o = Ke.ensure();
      for (const x of s)
        (x.f & 1024) === 0 && o.schedule(x, 4096);
    }
    if (Jt = null, Xt = null, this.merge_requests.size > 0) {
      const x = Array.from(this.merge_requests, Pa).filter((D) => D !== this && D.linked && !D.is_fork).sort((D, S) => D.id - S.id);
      if (this.merge_requests.clear(), x.length > 0) {
        this.#o(n), this.#o(r);
        for (var u = this, c = x.length; c--; ) {
          var p = x[c];
          p !== u && (p.#y(u), u = p);
        }
        return u;
      }
    }
    if (this.#d()) {
      this.#o(n), this.#o(r);
      for (const x of this.#i)
        En(x, l);
      return s.length > 0 ? (
        /** @type {Batch} */
        /** @type {unknown} */
        te
      ) : null;
    }
    const E = this.#w();
    if (E)
      return this.#o(n), this.#o(r), E.#y(this), E;
    this.#T(!0), this.#x(this.#e);
    var R = dr, O = Yt;
    try {
      dr = !0;
      var _ = ss(n);
      ss(r, _);
    } finally {
      dr = R, Yt = O;
    }
    this.#l?.resolve();
    var F = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      te
    );
    if (this.#t.size === 0 && (this.#n.length === 0 || F !== null) && this.#_(), F !== null && ne !== null)
      for (const [x, D] of ne.reverted_values)
        F.previous.get(x)?.wv !== D.wv && ne.reverted_values.delete(x);
    return F;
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
  #E(t, r, n, s) {
    t.wv = s - 1;
    for (var l = t.first; l !== null; ) {
      var a = l.f, i = (a & 96) !== 0, f = i && l.wv < s, o = f || (a & 139264) !== 0 || this.#v(l);
      if (!o && l.fn !== null) {
        i ? (a & 64) !== 0 && (l.wv = s - 1) : (a & 4) !== 0 ? r.push(l) : Yn(l) && lr(l);
        var u = l.first;
        if (u !== null) {
          l = u;
          continue;
        }
      }
      for (; l !== null; ) {
        var c = l.next;
        if (c !== null) {
          l = c;
          break;
        }
        l = l.parent;
      }
    }
  }
  #w() {
    for (var t = this.prev; t !== null; t = t.prev)
      if (!t.is_fork && this.#C(t)) return t;
    return null;
  }
  /** @param {Batch} batch */
  #C(t) {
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
  #y(t) {
    for (const n of t.merge_requests) this.merge_requests.add(n);
    t.merge_requests.clear();
    for (const [n, s] of t.current) {
      if (!this.previous.has(n)) {
        const l = t.previous.get(n);
        l && this.previous.set(n, l);
      }
      this.current.set(n, s);
    }
    for (const [n, s] of t.async_deriveds) {
      const l = this.async_deriveds.get(n);
      l && l !== s && s.promise.then(l.resolve, l.reject), this.async_deriveds.set(n, s);
    }
    for (const [n, s] of t.records ?? [])
      (n.f & 16) === 0 && (this.records?.get(n), (this.records ??= /* @__PURE__ */ new Map()).set(n, s), t.records?.delete(n));
    if (t.async_deriveds.clear(), t.#t.size > 0) {
      for (const [n, s] of t.#t)
        this.#t.set(n, (this.#t.get(n) ?? 0) + s);
      t.#t.clear();
    }
    if (t.#s.length > 0) {
      for (const n of t.#s)
        this.#s.push(n);
      t.#s.length = 0;
    }
    if (t.#a.size > 0) {
      for (const [n, s] of t.#a)
        this.#g(n, s);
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
      var n = t[r], s = n.f & 6144;
      s !== 0 && (this.#g(n, n.dv === null ? 4096 : s), Fe(n, 1024));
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
  capture(t, r, n, s = !1, l = null) {
    var a = this.previous.get(t), i = Xa(this, t);
    a === void 0 && (a = i?.previous.get(t), a === void 0 && (t.v !== xe || (t.f & 4194306) === 0) && (a = {
      v: t.v,
      wv: t.wv,
      e: (t.f & 8388608) !== 0,
      assigned: (t.f & 67108864) !== 0
    }), a !== void 0 && this.previous.set(t, a)), ot ? Ps(t) : a !== void 0 && (ne?.reverted_values.set(t, a), ne?.derived_cache.clear());
    var f = {
      v: r,
      wv: n ? t.wv : In(),
      e: s,
      // a write to a derived is an assignment
      assigned: (t.f & 2) !== 0,
      async: (t.f & 4194304) !== 0
    };
    this.current.set(t, f), dr && (Yt ??= /* @__PURE__ */ new Set()).add(t), j?.set(t, f), n && $n(), Ft?.delete(
      /** @type {Derived} */
      t
    ), !this.is_fork && i !== null && i.previous.set(t, f), !this.is_fork && !n && i === null && Qa(t, f), n || (Nt = null, Jr = 0, this.mark(t, 2048, l), Nt = null);
  }
  deactivate() {
    te = cr = j = Ft = Te = null;
  }
  flush() {
    var t = Cr(this.previous);
    try {
      if (this.#c(), Zr.size > 0)
        for (const r of Zr)
          Zr.delete(r), r.linked && !r.#f && r.#c();
    } finally {
      rs = 0, hn = null, Jt = null, Xt = null, ne = t.parent, this.deactivate();
    }
  }
  discard() {
    this.#x(this.#r);
    for (const t of this.async_deriveds.values())
      t.reject(es);
    this.#_(), this.#l?.resolve();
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
      dt?.size ? dt : null
    );
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    (this.#r ??= /* @__PURE__ */ new Map()).set(
      t,
      dt?.size ? dt : null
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
  #x(t) {
    t === null || t.size === 0 || (yi(() => {
      for (const [n, s] of t) {
        if (s === null) {
          n(this);
          continue;
        }
        var r = Cr();
        for (const [l, a] of s)
          r.reverted_values.has(l) && r.reverted_values.set(l, a);
        try {
          n(this);
        } finally {
          ne = r.parent;
        }
      }
    }), t.clear());
  }
  settled() {
    return (this.#l ??= Ta()).promise;
  }
  static ensure() {
    if (te === null) {
      const t = te = new Ke();
      cr === null && !Zt && Sn(() => {
        t.started || t.flush();
      });
    }
    return te;
  }
  /**
   * Make this the current batch, and its view of the world the active one
   */
  activate() {
    te = this, Te = this, Xr !== this.id && (Xr = null);
    {
      j = Ft = null;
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
    var s = t.reactions;
    if (s !== null) {
      var l = s.length;
      if (Jr += l, Jr > 1e5 && Nt === null && (Nt = /* @__PURE__ */ new Set()), Nt !== null) {
        if (Nt.has(t)) return;
        Nt.add(t);
      }
      for (var a = 0; a < l; a++) {
        var i = s[a], f = i.f, o = (f & 2048) === 0;
        if ((f & 2) !== 0) {
          o && Fe(i, r);
          var u = (
            /** @type {Derived} */
            i
          );
          Ft?.delete(u), this.mark(u, 4096, n);
        } else if (o) {
          var c = (
            /** @type {Effect} */
            i
          );
          (f & 16) !== 0 && lt !== null && (Fe(c, r), lt.add(c)), n !== null ? (Fe(c, r), n.push(c)) : this.schedule(c, r);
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
    if (hn = t, cr === this || !this.started && !this.is_fork && t === P) {
      this.#m(t, r);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && Te === null) {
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
  #T(t = !1) {
    var r = this.records;
    if (r !== null) {
      this.records = null;
      for (const [s, l] of r)
        if ((s.f & 16386) === 0) {
          var n = (s.f & 4194304) !== 0 && os(l) && !os(s);
          if (t && !n && (rl(s, l), (s.f & 4194304) !== 0))
            for (let a = pt; a !== null; a = a.next)
              a !== this && !a.records?.has(s) && a.async_deriveds.get(
                /** @type {Effect} */
                s
              )?.reject(es);
          bi(s);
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
      t === null ? pt = r : t.next = r, r === null ? $t = t : r.prev = t, this.linked = !1, this.#T();
    }
  }
}
let ja = null;
function Qt(e) {
  return Wa(e);
}
function Wa(e) {
  var t = Zt, r = Te !== te ? Te : null;
  Zt = !0;
  try {
    for (var n; ; ) {
      if (La(), te === null)
        return (
          /** @type {T} */
          n
        );
      te.flush();
    }
  } finally {
    Zt = t, Te = r;
  }
}
function Za() {
  try {
    Fa();
  } catch (e) {
    Ir(e, hn);
  }
}
var dr = !1, Yt = null;
let lt = null, dt = null;
function Ja(e) {
  if ((e.f & 32772) !== 4) return !1;
  for (var t = e.b; t !== null; t = t.parent)
    if (t.is_pending)
      return t.defer_effect(e), !0;
  return !1;
}
function ss(e, t = null) {
  var r = e.length;
  if (r === 0) return t;
  for (var n = 0; n < r; ) {
    var s = e[n++];
    if ((s.f & 24576) === 0 && // don't run if already marked for destruction in the next batch
    // (this can happen if an effect writes a value which e.g. makes an if block falsy)
    !te?.is_skipped(s) && !Ja(s) && Yn(s)) {
      lt = /* @__PURE__ */ new Set();
      var l = nr;
      if (lr(s), s.edges === null && s.first === null && s.nodes === null && s.teardown === null && s.ac === null && On(s), lt?.size > 0) {
        var a = ne;
        t !== null && Cr(t);
        var i = dt;
        dt = new Map(t);
        try {
          for (const o of lt) {
            if ((o.f & 24576) !== 0 || te?.is_skipped(o)) continue;
            const u = [o];
            let c = o.parent;
            for (; c !== null; )
              lt.has(c) && (lt.delete(c), u.push(c)), c = c.parent;
            for (let p = u.length - 1; p >= 0; p--) {
              const E = u[p];
              (E.f & 24576) !== 0 || te?.is_skipped(E) || lr(E);
            }
          }
        } finally {
          dt = i, lt?.clear(), ne = a;
        }
      }
      if (nr !== l && te !== null && Yt !== null)
        for (const o of Yt) {
          var f = te.current.get(o);
          f !== void 0 && f.wv > l && (t ??= /* @__PURE__ */ new Map()).set(o, f);
        }
    }
    Yt?.clear();
  }
  return lt = null, t;
}
function Xa(e, t) {
  for (var r = e.next; r !== null && (r.is_fork || !r.current.has(t)); )
    r = r.next;
  return r;
}
function Qa(e, t) {
  $n(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | 8388608 : e.f & -8388609, (e.f & 2) !== 0 && (e.f |= 67108864, ur(
    /** @type {Derived} */
    e
  ));
}
function En(e, t) {
  if (!(t !== 0 && (e.f & 32) !== 0 && e.wv < t)) {
    Fe(e, 1024);
    for (var r = e.first; r !== null; )
      En(r, t), r = r.next;
  }
}
function ei(e) {
  G === null && (P === null && Aa(), Da()), ot && Na();
}
function ti(e, t) {
  var r = t.last;
  r === null ? t.last = t.first = e : (r.next = e, e.prev = r, t.last = e);
}
function it(e, t) {
  var r = G;
  r !== null && (r.f & 8192) !== 0 && (e |= 8192);
  var n = {
    ctx: Ie,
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
    r: Ls
  }, s = n;
  if ((e & 4) !== 0)
    Jt !== null ? Jt.push(n) : Ke.ensure().schedule(n, 2048);
  else if (t !== null) {
    try {
      lr(n);
    } catch (a) {
      throw Ve(n), a;
    }
    s.edges === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    (s.f & 524288) === 0 && (s = s.first, (e & 16) !== 0 && (e & 65536) !== 0 && s !== null && (s.f |= 65536));
  }
  if (s !== null && (s.parent = r, r !== null && ti(s, r), P !== null && (P.f & 2) !== 0 && (e & 64) === 0)) {
    var l = (
      /** @type {Derived} */
      P
    );
    (l.effects ??= []).push(s);
  }
  return n;
}
function ri() {
  return P !== null && !qe;
}
function ni(e) {
  const t = it(8, null);
  return Fe(t, 1024), t.teardown = e, t;
}
function gr(e) {
  ei();
  var t = (
    /** @type {Effect} */
    G.f
  ), r = !P && (t & 32) !== 0 && Ie !== null && !Ie.i;
  if (r) {
    var n = (
      /** @type {ComponentContext} */
      Ie
    );
    (n.e ??= []).push(e);
  } else
    return Ms(e);
}
function Ms(e) {
  return it(4, e);
}
function si(e) {
  Ke.ensure();
  const t = it(524352, e);
  return () => {
    Ve(t);
  };
}
function li(e) {
  Ke.ensure();
  const t = it(524352, e);
  return (r = {}) => new Promise((n) => {
    r.outro ? Mt(t, () => {
      Ve(t), n(void 0);
    }) : (Ve(t), n(void 0));
  });
}
function Vs(e) {
  return it(4, e);
}
function ai(e, t = 0) {
  return it(8 | t, e);
}
function ee(e, t = [], r = [], n = []) {
  Ba(n, t, r, (s) => {
    it(8, () => {
      e(...s.map(v));
    });
  });
}
function kn(e, t = 0) {
  var r = it(16 | t, e);
  return r;
}
function Et(e) {
  return it(524320, e);
}
function Hs(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const r = ot, n = Br, s = ne, l = P;
    as(!0), Qe(null);
    try {
      t.call(null);
    } catch (a) {
      Ir(a, e.parent);
    } finally {
      as(r, n), _n(s), Qe(l);
    }
  }
}
function zn(e, t = !1) {
  var r = e.first;
  for (e.first = e.last = null; r !== null; ) {
    var n = r.next;
    (r.f & 64) !== 0 ? Us(r) : Ve(r, t), r = n;
  }
}
function ii(e) {
  for (var t = e.first; t !== null; ) {
    var r = t.next;
    (t.f & 64) !== 0 ? (On(t), Us(t)) : (t.f & 32) === 0 && Ve(t), t = r;
  }
}
function Us(e) {
  e.parent = e.prev = e.next = null, Ka(e);
}
function Ve(e, t = !0) {
  var r = !1;
  (t || (e.f & 262144) !== 0) && e.nodes !== null && e.nodes.end !== null && (oi(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), r = !0), e.f |= 33554432, zn(e, t && !r), Bn(e);
  var n = e.nodes && e.nodes.t;
  if (n !== null)
    for (const l of n)
      l.stop();
  Hs(e), e.f ^= 33554432, e.f |= 16384;
  var s = e.parent;
  s !== null && s.first !== null && On(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function oi(e, t) {
  for (; e !== null; ) {
    var r = e === t ? null : /* @__PURE__ */ tt(e);
    Vn(
      /** @type {ChildNode} */
      e
    ), e = r;
  }
}
function On(e) {
  var t = e.parent, r = e.prev, n = e.next;
  r !== null && (r.next = n), n !== null && (n.prev = r), t !== null && (t.first === e && (t.first = n), t.last === e && (t.last = r));
}
function Mt(e, t, r = !0) {
  var n = [];
  e.f |= 256, Gs(e, n, !0);
  var s = () => {
    r && Ve(e), t && t();
  }, l = n.length;
  if (l > 0) {
    var a = ne, i = () => {
      if (!--l) {
        var o = ne;
        try {
          a && (a.derived_cache.clear(), _n(a)), s();
        } finally {
          a && _n(o);
        }
      }
    };
    for (var f of n)
      f.out(i);
  } else
    s();
}
function Gs(e, t, r) {
  if ((e.f & 8192) === 0) {
    e.f ^= 8192;
    var n = e.nodes && e.nodes.t;
    if (n !== null)
      for (const i of n)
        (i.is_global || r) && t.push(i);
    for (var s = e.first; s !== null; ) {
      var l = s.next;
      if ((s.f & 64) === 0) {
        var a = (s.f & 65536) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (s.f & 32) !== 0 && (e.f & 16) !== 0;
        Gs(s, t, a ? r : !1);
      }
      s = l;
    }
  }
}
function Dr(e) {
  e.f &= -257, qs(e, !0);
}
function qs(e, t) {
  if ((e.f & 256) === 0 && (e.f & 8192) !== 0) {
    e.f ^= 8192;
    var r = Nn;
    ((e.f & 1024) === 0 || r) && Ke.ensure().schedule(e, 4096);
    for (var n = e.first; n !== null; ) {
      var s = n.next, l = (n.f & 65536) !== 0 || (n.f & 32) !== 0;
      qs(n, l ? t : !1), n = s;
    }
    var a = e.nodes && e.nodes.t;
    if (a !== null)
      for (const i of a)
        (i.is_global || t) && i.in();
  }
}
function Ks(e, t) {
  if (e.nodes)
    for (var r = e.nodes.start, n = e.nodes.end; r !== null; ) {
      var s = r === n ? null : /* @__PURE__ */ tt(r);
      et(t, r), r = s;
    }
}
let ls = !1;
function ui() {
  ls || (ls = !0, Oi(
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
            t[pr]?.();
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function fi(e) {
  var t = P, r = G;
  Qe(null), bt(null);
  try {
    return e();
  } finally {
    Qe(t), bt(r);
  }
}
function vi(e, t, r, n = r) {
  e.addEventListener(t, () => fi(r));
  const s = (
    /** @type {any} */
    e[pr]
  );
  s ? e[pr] = () => {
    s(), n(!0);
  } : e[pr] = () => n(!0), ui();
}
let ot = !1, Br = 0;
function as(e, t = nr) {
  ot = e, Br = t;
}
let js = { v: void 0, wv: 0, e: !1, assigned: !1 }, P = null, qe = !1;
function Qe(e) {
  P = e;
}
let G = null;
function bt(e) {
  G = e;
}
let Je = null;
function Ws(e) {
  P !== null && ((P.f & 2097152) !== 0 || (P.f & 2) !== 0) && (Je ??= /* @__PURE__ */ new Set()).add(e);
}
let se = null, Oe = 0, Bt = null, Pe = null;
function ci(e) {
  Pe = e;
}
let nr = 1, St = 0, kt = St;
function is(e) {
  kt = e;
}
let Xe = 0, Me = null, sr = 0;
function $n() {
  Xe !== 0 && (Me?.clear(), sr++);
}
function di() {
  Xe = 0, Me = null;
}
function _i(e) {
  if (Me !== null) {
    var t = Me.get(e);
    if (t && t.entry.wv === t.wv) return t.entry;
  }
}
function hi(e, t, r) {
  Me !== null && r === sr && Me.set(e, { entry: t, wv: t.wv });
}
function In(e = !1) {
  return e || $n(), ++nr;
}
function Zs(e) {
  return j === null ? (rr(e), e.wv) : (e.f & 2) !== 0 ? xr(
    /** @type {Derived} */
    e
  ).wv : (j.get(e) ?? e).wv;
}
function Ar(e, t) {
  if (e !== null) {
    Xe !== 0 && j !== null && (Xe += t.length, Xe > 1e5 && (Me ??= /* @__PURE__ */ new Map()));
    for (var r = 0; r < t.length; r++)
      if (Zs(e[r]) !== t[r]) return !1;
  }
  return !0;
}
function Ln(e, t, r = null) {
  if (e !== null)
    for (var n = 0; n < e.length; n++) {
      var s = e[n];
      if ((s.f & 2) === 0) {
        if (Zs(s) > t) return !0;
        continue;
      }
      var l = (
        /** @type {Derived} */
        s
      );
      if (j === null ? rr(
        /** @type {Derived} */
        s
      ) : l = xr(
        /** @type {Derived} */
        s
      ), l.wv > t) {
        var a = l === s ? (s.f & 67108864) !== 0 : !("dv" in l);
        if (a) return !0;
        if (r === null)
          r = /* @__PURE__ */ new Set();
        else if (r.has(l))
          continue;
        if (Ln(
          /** @type {DerivedRecord} */
          l.deps,
          t,
          r
        ))
          return !0;
        r.add(l);
      }
    }
  return !1;
}
function Js(e) {
  return (e.f & 4194320) !== 0 && Te?.get_record(e) || e;
}
function Yn(e) {
  var t = e.f;
  if ((t & 6144) === 0)
    return !1;
  if ((t & 67108864) !== 0) {
    if (Ln(e.deps, e.wv)) return !0;
  } else {
    if ((t & 2048) !== 0)
      return !0;
    var r = Js(e), n = r.deps, s = r.dv;
    if (s === null) return !0;
    if (j === null) {
      var l = Xe !== 0, a = sr;
      if (l && (Xe += s.length, Xe > 1e5 && (Me ??= /* @__PURE__ */ new Map(), (t & 512) === 0 && Me.get(
        /** @type {Derived} */
        e
      ) === null)))
        return !1;
      for (var i = 0, f = s.length; i < f; i++) {
        var o = (
          /** @type {Value[]} */
          n[i]
        );
        if (rr(o), o.wv !== s[i]) return !0;
      }
      l && (t & 514) === 2 && a === sr && Me?.set(
        /** @type {Derived} */
        e,
        null
      );
    } else if (!Ar(n, s))
      return !0;
  }
  return (t & 512) !== 0 && Fe(e, 1024), !1;
}
function Xs(e, t, r) {
  var n = e.reactions;
  if (n !== null && !(Je !== null && Je.has(e)))
    for (var s = r === void 0 ? 2048 : 4096, l = 0; l < n.length; l++) {
      var a = n[l];
      if ((a.f & 2) !== 0) {
        var i = (
          /** @type {Derived} */
          a
        );
        if (r ??= /* @__PURE__ */ new Set(), r.has(i)) continue;
        r.add(i), Xs(i, t, r);
      } else t === a && Ke.ensure().schedule(t, s);
    }
}
let Lt = null;
function os({ deps: e, dv: t }) {
  return t === null || t.some((r, n) => (
    /** @type {Value[]} */
    e[n].wv !== r
  ));
}
function pi(e) {
  return (e & 4194304) === 0 && (e & 32784) !== 32784 ? !1 : Te !== null && Te === te;
}
function Qs(e) {
  var t = se, r = Oe, n = Bt, s = Pe, l = P, a = Je, i = Ie, f = qe, o = kt, u = e.f;
  se = /** @type {null | Value[]} */
  null, Oe = 0, Bt = null, Pe = null, P = (u & 96) === 0 ? e : null, Je = null, yr(e.ctx), qe = !1, kt = ++St;
  var c = Lt;
  Lt = null;
  try {
    e.f |= 2097152;
    var p = (
      /** @type {Function} */
      e.fn
    ), E = p();
    if (e.f |= 32768, us(e, u, E, !1), zs() && Pe !== null && !qe && // bail out if the effect didn't read anything
    (se !== null || Oe > 0) && (e.f & 6146) === 0)
      for (var R = 0; R < /** @type {Source[]} */
      Pe.length; R++)
        Xs(
          Pe[R],
          /** @type {Effect} */
          e
        );
    if (l !== null && l !== e) {
      if (St++, l.deps !== null)
        for (let _ = 0; _ < r; _ += 1)
          l.deps[_].rv = St;
      if (t !== null)
        for (const _ of t)
          _.rv = St;
      Pe !== null && (s === null ? s = Pe : s.push(.../** @type {Source[]} */
      Pe));
    }
    return E;
  } catch (_) {
    var O = _;
    try {
      O = Ra(_);
    } finally {
      us(e, u, O, O === _);
    }
    return O;
  } finally {
    Lt?.signal, e.f ^= 2097152, se = t, Oe = r, Bt = n, Pe = s, P = l, Je = a, yr(i), qe = f, kt = o, Lt = c;
  }
}
function us(e, t, r, n) {
  var s = e.deps, l = Oe + (se === null ? 0 : se.length), a = e.dv;
  if ((e.f & 16384) === 0) {
    if ((t & 2) !== 0 && ot) {
      for (var i = 0, f = 0; f < l; f++) {
        var o = f < Oe ? (
          /** @type {Value[]} */
          s[f]
        ) : (
          /** @type {Value[]} */
          se[f - Oe]
        );
        i = Math.max(i, il(o));
      }
      js = {
        v: r,
        wv: i,
        e: n,
        assigned: (t & 67108864) !== 0
      };
      return;
    }
    if ((t & 2) !== 0 && j === null && pt !== null && pt.next !== null && tl(
      /** @type {Derived} */
      e,
      t
    ), se === null && j === null && a !== null && l === s?.length && e.edges === s && (t & 4194320) === 0) {
      for (var u = 0; u < l; u++) a[u] = s[u].wv;
      a.length !== l && (a.length = l), (t & 2) !== 0 && el(
        /** @type {Derived} */
        e,
        r,
        n
      );
      return;
    }
    Ei(e, t, l, r, n);
  }
}
function el(e, t, r) {
  var n = e.f & -67108865;
  (r || (n & 8388608) !== 0 || !e.equals(t)) && (e.v = t, e.wv = In(!0), n = r ? n | 8388608 : n & -8388609), e.f = n, ur(e);
}
function Ei(e, t, r, n, s) {
  var l = pi(t);
  if (j !== null && (t & 2) !== 0) {
    var a = j.get(
      /** @type {Derived} */
      e
    );
    a !== void 0 && a.wv !== /** @type {Derived} */
    e.wv && (l = !0);
  }
  var i = e.deps, f = i;
  (se !== null || Oe !== i?.length) && (f = Oe === 0 ? se : (
    /** @type {Value[]} */
    i.slice(0, Oe).concat(se ?? [])
  ));
  for (var o = !l && j === null && e.dv !== null ? e.dv : [], u = 0; u < r; u++) {
    var c = (
      /** @type {Value[]} */
      f[u]
    );
    o[u] = gi(c), j !== null && (t & 2) !== 0 && (o[u] !== c.wv || (c.f & 1026) === 2) && (l = !0);
  }
  o.length !== r && (o.length = r), !l && j !== null && (t & 2) !== 0 && tl(
    /** @type {Derived} */
    e,
    t
  );
  var p = l || nl(e), E = ri() && (e.f & 512) !== 0, R = e.edges;
  if (l && R !== null) {
    if (se !== null) {
      e.edges = R = R.slice();
      for (c of se)
        Ht.call(R, c) || (R.push(c), E && (c.reactions ??= []).push(e));
    }
  } else if (!p && R === i) {
    if (R !== null)
      for (u = Oe; u < R.length; u++) Fr(e, R[u]);
    if (E && se !== null)
      for (c of se) (c.reactions ??= []).push(e);
    e.edges = f;
  } else {
    var O = new Set(f);
    if (p)
      for (var _ = pt; _ !== null; _ = _.next)
        for (c of _.records?.get(e)?.deps ?? []) O.add(c);
    var F = p ? Array.from(O) : f;
    for (c of R ?? [])
      O.delete(c) || Fr(e, c);
    if (E)
      for (c of O) (c.reactions ??= []).push(e);
    e.edges = F;
  }
  if (l) {
    var x = (
      /** @type {Batch} */
      Te
    );
    (x.records ??= /* @__PURE__ */ new Map()).set(
      e,
      (t & 2) !== 0 ? {
        deps: f,
        dv: o,
        v: n,
        e: s,
        wv: mi(
          /** @type {Derived} */
          e,
          x,
          n,
          s
        ),
        ac: Lt
      } : { deps: f, dv: o, ac: Lt }
    );
  } else
    e.deps = f, e.dv = o, (t & 2) !== 0 && (el(
      /** @type {Derived} */
      e,
      n,
      s
    ), Te?.records?.delete(e));
}
function tl(e, t) {
  var r = e.dv;
  if (
    // no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
    !(r === null || r.length === 0 || // an assigned value isn't a run, see `get_view`
    (t & 67108864) !== 0)
  )
    for (var n, s = pt; s !== null; s = s.next)
      s !== Te && !s.records?.has(e) && (n ??= {
        deps: e.deps,
        dv: r.slice(),
        v: e.v,
        wv: e.wv,
        e: (t & 8388608) !== 0
      }, (s.records ??= /* @__PURE__ */ new Map()).set(e, n));
}
function gi(e) {
  if (j === null) return e.wv;
  if ((e.f & 2) !== 0) {
    var t = (
      /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
      Ft
    ), r = t.get(
      /** @type {Derived} */
      e
    );
    return r !== void 0 ? r.wv : Bt?.get(
      /** @type {Derived} */
      e
    ) ?? -1;
  }
  return (j.get(e) ?? e).wv;
}
function mi(e, t, r, n) {
  if (!n) {
    var s = (
      /** @type {DerivedRecord | undefined} */
      t.get_record(e)
    );
    if (s !== void 0 && !s.e && e.equals.call(s, r))
      return s.wv;
    if ((e.f & 8388608) === 0 && e.equals(r)) return e.wv;
  }
  return In(!0);
}
function rl(e, t) {
  if (e.deps = t.deps, e.dv = (e.f & 2) !== 0 ? t.dv.slice() : t.dv, (e.f & 2) !== 0) {
    var r = (
      /** @type {Derived} */
      e
    );
    r.v = t.v, r.wv = /** @type {number} */
    t.wv, r.f = (t.e ? r.f | 8388608 : r.f & -8388609) & -67108865, ur(r);
  }
  e.ac = t.ac ?? null, t.ac = null;
}
function nl(e) {
  for (var t = pt; t !== null; t = t.next)
    if (t.records?.has(e)) return !0;
  return !1;
}
function bi(e) {
  var t = e.edges, r = e.deps;
  if (!(t === r || nl(e))) {
    for (
      var n of
      /** @type {Value[]} */
      t
    )
      (r === null || !Ht.call(r, n)) && Fr(e, n);
    e.edges = r;
  }
}
function sl(e, t) {
  var r = e.reactions ??= [];
  Ht.call(r, t) || r.push(t);
}
function Fr(e, t) {
  let r = t.reactions;
  if (r !== null) {
    var n = ga.call(r, e);
    if (n !== -1) {
      var s = r.length - 1;
      s === 0 ? r = t.reactions = null : (r[n] = r[s], r.pop());
    }
  }
  if (r === null && (t.f & 2) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (se === null || !Ht.call(se, t))) {
    var l = (
      /** @type {Derived} */
      t
    );
    (l.f & 512) !== 0 && (l.f ^= 512, Ft?.delete(l)), l.v !== xe && ur(l), Ua(l), Bn(l);
  }
}
function Bn(e) {
  var t = e.edges;
  if (t !== null)
    for (var r = 0; r < t.length; r++)
      Fr(e, t[r]);
}
function lr(e) {
  var t = e.f;
  if ((t & 16384) === 0) {
    Fe(e, 1024);
    var r = G;
    G = e;
    try {
      if ((t & 16777232) !== 0 ? ii(e) : zn(e), Hs(e), (e.f & 16384) !== 0) return;
      var n = Qs(e);
      e.teardown = typeof n == "function" ? n : null, (t & 96) === 0 && (e.wv = nr);
      var s;
      As && Ia && (e.f & 2048) !== 0 && e.edges;
    } finally {
      G = r;
    }
  }
}
function v(e) {
  var t = e.f, r = (t & 2) !== 0, n = !1, s = null;
  if (P !== null && !qe) {
    var l = G !== null && (G.f & 16384) !== 0;
    if (!l && (Je === null || !Je.has(e))) {
      n = r && (e.f & 512) === 0 && (P.f & 512) !== 0;
      var a = P.deps;
      if ((P.f & 2097152) !== 0)
        e.rv < St && (e.rv = St, se === null && a !== null && a[Oe] === e ? Oe++ : se === null ? se = [e] : se.push(e));
      else {
        s = P;
        var i = P.edges;
        (i === null || !Ht.call(i, e)) && (P.edges = i === null ? [e] : [...i, e]), sl(e, P);
      }
    }
  }
  if (ot) {
    var f = al(e);
    if (f !== void 0) {
      if (f.e) throw f.v;
      return f.v;
    }
  }
  var o;
  if (r) {
    var u = (
      /** @type {Derived} */
      e
    ), c = (u.f & 32768) === 0;
    if (n && (u.f |= 512), (t & 512) === 0 && !c && Xe === 0) {
      Xe = 1;
      try {
        j === null ? rr(u) : o = xr(u);
      } finally {
        di();
      }
    } else j === null ? rr(u) : o = xr(u);
    if (o !== void 0 && (u.f & 512) === 0 && P !== null && !qe && (P.f & 2097152) !== 0) {
      var p = (Bt ??= /* @__PURE__ */ new Map()).get(u);
      Bt.set(u, p === void 0 || p === o.wv ? o.wv : -1);
    }
    n && !c && (Ys(u), ll(u));
  } else j !== null && (o = j.get(e));
  if (s !== null && wi(s, e, o === void 0 ? e.wv : o.wv), o !== void 0 && o !== e) {
    if (o.e) throw o.v;
    return o.v;
  }
  if ((e.f & 8388608) !== 0)
    throw e.v;
  return e.v;
}
function wi(e, t, r) {
  var n = Js(e), s = n.deps;
  n.dv !== null && (s === null || !Ht.call(s, t)) && (n.deps = s === null ? [t] : [...s, t], n.dv.push(r));
}
function ll(e) {
  if (e.f |= 512, e.edges !== null)
    for (const t of e.edges)
      sl(t, e), (t.f & 2) !== 0 && (t.f & 512) === 0 && (Ys(
        /** @type {Derived} */
        t
      ), ll(
        /** @type {Derived} */
        t
      ));
}
function al(e) {
  var t = e.wv > Br ? void 0 : ne?.reverted_values.get(e);
  if ((e.f & 2) === 0) return t;
  var r = (
    /** @type {Derived} */
    e
  ), n = (ne ?? Cr()).derived_cache, s = n.get(r);
  if (s !== void 0) return s;
  var l = t ?? j?.get(r), a = l === void 0 ? (r.f & 67108864) !== 0 : l.assigned, i = l === void 0 && !a ? r.dv : null, f = r.deps ?? [], o = a || i !== null, u = i?.length ?? f.length;
  l ??= {
    v: r.v,
    wv: r.wv,
    e: (r.f & 8388608) !== 0,
    assigned: (r.f & 67108864) !== 0
  };
  for (var c = 0; o && c < u; c++) {
    var p = il(f[c]);
    o = i === null ? p <= l.wv : p === i[c];
  }
  return o ? s = l : (Yr(r), s = js, l.wv < s.wv && !l.e && !s.e && r.equals.call(l, s.v) && (s.wv = l.wv)), n.set(r, s), s;
}
function il(e) {
  return (al(e) ?? j?.get(e) ?? e).wv;
}
function yi(e) {
  var t = qe;
  try {
    return qe = !0, e();
  } finally {
    qe = t;
  }
}
function Qr(e) {
  return (j?.get(e) ?? e).v;
}
function fs(e) {
  var t = ot && e.wv <= Br ? ne?.reverted_values.get(e) : void 0;
  return (t ?? j?.get(e) ?? e).v;
}
function We(e) {
  if (typeof e != "object" || e === null || jt in e || Ts in e)
    return e;
  const t = Fs(e);
  if (t !== ba && t !== wa)
    return e;
  var r = /* @__PURE__ */ new Map(), n = Or(e), s = /* @__PURE__ */ K(0), l = kt, a = (f) => {
    if (kt === l)
      return f();
    var o = P, u = kt;
    Qe(null), is(l);
    var c = f();
    return Qe(o), is(u), c;
  };
  n && r.set("length", /* @__PURE__ */ K(
    /** @type {any[]} */
    e.length
  ));
  var i = (f, o) => a(() => {
    var u = o?.writable ? o.value : xe, c = /* @__PURE__ */ K(u);
    try {
      c.v = We(u);
    } catch {
    }
    return c;
  });
  return new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(f, o, u) {
        (!("value" in u) || u.configurable === !1 || u.enumerable === !1 || u.writable === !1) && ka(), Wt(s);
        var c = r.get(o);
        return c === void 0 ? a(() => {
          var p = /* @__PURE__ */ K(u.value);
          return r.set(o, p), p;
        }) : vt(c, u.value, !0), !0;
      },
      deleteProperty(f, o) {
        Wt(s);
        var u = r.get(o);
        return u === void 0 && o in f && (u = i(o, ct(f, o)), r.set(o, u)), u !== void 0 && (vt(u, xe), ts(s)), !0;
      },
      get(f, o, u) {
        if (o === jt)
          return e;
        var c = r.get(o), p = o in f;
        if (c === void 0 && (!p || ct(f, o)?.writable) && (c = a(() => {
          var R = We(p ? f[o] : xe), O = /* @__PURE__ */ K(R);
          return O;
        }), r.set(o, c)), c !== void 0) {
          var E = v(c);
          return E === xe ? void 0 : E;
        }
        return Reflect.get(f, o, u);
      },
      getOwnPropertyDescriptor(f, o) {
        this.has?.(f, o);
        var u = Reflect.getOwnPropertyDescriptor(f, o), c = r.get(o);
        if (c !== void 0) {
          var p = v(c);
          if (p === xe)
            return;
          if (u && "value" in u)
            u.value = p;
          else
            return {
              enumerable: !0,
              configurable: !0,
              value: p,
              writable: !0
            };
        }
        return u;
      },
      has(f, o) {
        if (o === jt)
          return !0;
        var u = r.get(o), c = u === void 0 && Reflect.has(f, o);
        if (u !== void 0 || (G !== null || P !== null) && (!c || ct(f, o)?.writable)) {
          u === void 0 && (u = a(() => {
            var E = c ? We(f[o]) : xe, R = /* @__PURE__ */ K(E);
            return R;
          }), r.set(o, u));
          var p = v(u);
          return p !== xe;
        }
        return c;
      },
      set(f, o, u, c) {
        Wt(s);
        var p = r.get(o), E = o in f;
        if (n && o === "length")
          for (var R = u; R < Qr(
            /** @type {Source<number>} */
            p
          ); R += 1) {
            var O = r.get(R + "");
            O === void 0 && R in f && (O = i(R + "", ct(f, R)), r.set(R + "", O)), O !== void 0 && vt(O, xe);
          }
        var _ = ct(f, o);
        if (p === void 0)
          (!E || _?.writable) && (p = i(o, _), vt(p, We(u)), r.set(o, p));
        else {
          E = Qr(p) !== xe;
          var F = a(() => We(u));
          vt(p, F);
        }
        if (_?.set && _.set.call(c, u), !E) {
          if (n && typeof o == "string") {
            var x = (
              /** @type {Source<number>} */
              r.get("length")
            ), D = Number(o);
            Number.isInteger(D) && D >= Qr(x) && vt(x, D + 1);
          }
          ts(s);
        }
        return !0;
      },
      ownKeys(f) {
        v(s);
        var o = Reflect.ownKeys(f).filter((p) => {
          var E = r.get(p);
          return E === void 0 || fs(E) !== xe;
        });
        for (var [u, c] of r)
          fs(c) !== xe && !(u in f) && o.push(u);
        return o;
      },
      setPrototypeOf() {
        za();
      }
    }
  );
}
function vs(e) {
  try {
    if (e !== null && typeof e == "object" && jt in e)
      return e[jt];
  } catch {
  }
  return e;
}
function ol(e, t) {
  return Object.is(vs(e), vs(t));
}
var cs, ul = Ss, fl = Ss;
function xi() {
  if (cs === void 0) {
    cs = window;
    var e = Element.prototype, t = Node.prototype, r = Text.prototype;
    ul = ct(t, "firstChild").get, fl = ct(t, "nextSibling").get, Qn(e) && (e[un] = void 0, e[Rs] = null, e[fn] = void 0, e.__e = void 0), Qn(r) && (r[vn] = void 0);
  }
}
function Ti(e) {
  return document.createTextNode(e);
}
function ar() {
  return document.createTextNode("");
}
function Vt() {
  return document.createTextNode("");
}
// @__NO_SIDE_EFFECTS__
function wt(e) {
  return (
    /** @type {TemplateNode | null} */
    ul.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function tt(e) {
  return (
    /** @type {TemplateNode | null} */
    fl.call(e)
  );
}
function m(e, t) {
  if (!I)
    return /* @__PURE__ */ wt(e);
  var r = /* @__PURE__ */ wt(L);
  if (r === null)
    r = /** @type {TemplateNode} */
    et(L, ar());
  else if (t && rt(r) !== ir) {
    var n = ar();
    return yt(r, n), $e(n), n;
  }
  return t && Pr(
    /** @type {Text} */
    r
  ), $e(r), r;
}
function Ge(e, t = !1) {
  if (!I) {
    var r = /* @__PURE__ */ wt(e);
    return Ci(r) && zt(r) === "" ? /* @__PURE__ */ tt(r) : r;
  }
  if (t) {
    if (rt(L) !== ir) {
      var n = ar();
      return L && yt(L, n), $e(n), n;
    }
    Pr(
      /** @type {Text} */
      L
    );
  }
  return L;
}
function y(e, t = !1) {
  if (!I)
    return /* @__PURE__ */ wt(e);
  var r = m(e, t);
  return h(e), r;
}
function d(e, t = 1, r = !1) {
  let n = I ? L : e;
  for (var s; t--; )
    s = n, n = /** @type {TemplateNode} */
    /* @__PURE__ */ tt(n);
  if (!I)
    return n;
  if (r) {
    if (rt(n) !== ir) {
      var l = ar();
      return n === null ? s && Ni(s, l) : yt(n, l), $e(l), l;
    }
    Pr(
      /** @type {Text} */
      n
    );
  }
  return $e(n), n;
}
function vl(e) {
  e.textContent = "";
}
function cl() {
  if (dt === null) return !1;
  var e = (
    /** @type {Effect} */
    G.f
  );
  return (e & 32768) !== 0;
}
function Pn(e, t, r) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElement(e)
  );
}
function Sr() {
  return document.createDocumentFragment();
}
function Ri(e = "") {
  return document.createComment(e);
}
function dl(e, t, r = "") {
  if (t.startsWith("xlink:")) {
    e.setAttributeNS("http://www.w3.org/1999/xlink", t, r);
    return;
  }
  return e.setAttribute(t, r);
}
function Pr(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && rt(t) === ir; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
function Ci(e) {
  return e instanceof Comment;
}
function rt(e) {
  if (e != null)
    return e.nodeType;
}
function Mn(e) {
  return e.nodeName;
}
function _l(e) {
  return (
    /** @type {TemplateNode | null} */
    e.lastChild
  );
}
function hl(e) {
  return (
    /** @type {TemplateNode | null} */
    e.parentNode
  );
}
function et(e, t) {
  return e.appendChild(t);
}
function yt(e, t) {
  e.before(t);
}
function Ni(e, t) {
  e.after(t);
}
function Vn(e) {
  e.remove();
}
function Di(e, t) {
  return (
    /** @type {ChildNode} */
    e.removeChild(t)
  );
}
function Ai(e, t) {
  e.textContent = t;
}
function Fi(e, t) {
  e.nodeValue = t;
}
function zt(e) {
  return e.nodeValue;
}
function Mr(e, t) {
  return e.getAttribute(t);
}
function Vr(e, t) {
  e.removeAttribute(t);
}
function Si(e, t) {
  return e.hasAttribute(t);
}
function ki(e, t) {
  e.innerHTML = t;
}
function zi(e, t) {
  return document.importNode(e, t);
}
function Oi(e, t, r, n) {
  e.addEventListener(t, r, n);
}
function $i(e, t, r, n) {
  e.style.setProperty(t, r, n);
}
function Ii(e, t) {
  e.style.removeProperty(t);
}
function Li(e, t) {
  e.style.cssText = t;
}
function Yi(e, t, r) {
  e.classList.toggle(t, r);
}
xi();
const Bi = "5";
typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(Bi);
const Pi = ["touchstart", "touchmove"];
function Mi(e) {
  return Pi.includes(e);
}
const qt = /* @__PURE__ */ Symbol("events"), en = /* @__PURE__ */ Symbol("propagation stopped at"), pl = /* @__PURE__ */ new Set(), gn = /* @__PURE__ */ new Set();
function _t(e, t, r) {
  (t[qt] ??= {})[e] = r;
}
function El(e) {
  for (var t = 0; t < e.length; t++)
    pl.add(e[t]);
  for (var r of gn)
    r(e);
}
const _r = /* @__PURE__ */ new Map();
function Vi(e) {
  var t = /* @__PURE__ */ new Set(), r = (n) => {
    for (var s = 0; s < n.length; s++) {
      var l = n[s];
      if (!t.has(l)) {
        t.add(l);
        var a = Mi(l);
        for (const o of [e, document]) {
          var i = _r.get(o);
          i === void 0 && (i = /* @__PURE__ */ new Map(), _r.set(o, i));
          var f = i.get(l);
          f === void 0 ? (o.addEventListener(l, ds, { passive: a }), i.set(l, 1)) : i.set(l, f + 1);
        }
      }
    }
  };
  return r($r(pl)), gn.add(r), () => {
    for (var n of t)
      for (const a of [e, document]) {
        var s = (
          /** @type {Map<string, number>} */
          _r.get(a)
        ), l = (
          /** @type {number} */
          s.get(n)
        );
        --l == 0 ? (a.removeEventListener(n, ds), s.delete(n), s.size === 0 && _r.delete(a)) : s.set(n, l);
      }
    gn.delete(r);
  };
}
let tn = null, rn = !1;
function ds(e) {
  var t = this, r = e.cancelBubble;
  if (!(r && e[en] === t)) {
    r || delete e[en];
    var n = (
      /** @type {Node} */
      t.ownerDocument
    ), s = e.type, l = e.composedPath?.() || [], a = (
      /** @type {null | Element} */
      l[0] || e.target
    );
    tn = e, rn || (rn = !0, setTimeout(() => {
      rn = !1, tn = null;
    }));
    var i = 0, f = tn === e && e[qt];
    if (f) {
      var o = l.indexOf(f);
      if (o !== -1 && (t === document || t === /** @type {any} */
      window)) {
        e[qt] = t;
        return;
      }
      var u = l.indexOf(t);
      if (u === -1)
        return;
      o <= u && (i = o);
    }
    if (a = /** @type {Element} */
    l[i] || e.target, a !== t) {
      tr(e, "currentTarget", {
        configurable: !0,
        get() {
          return a || n;
        }
      });
      var c = P, p = G;
      Qe(null), bt(null);
      try {
        for (var E, R = []; a !== null && a !== t; ) {
          try {
            var O = a[qt]?.[s];
            O != null && (!/** @type {any} */
            a.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e.target === a) && O.call(a, e);
          } catch (_) {
            E ? R.push(_) : E = _;
          }
          if (e.cancelBubble) {
            r || (e[en] = t);
            break;
          }
          i++, a = i < l.length ? (
            /** @type {Element} */
            l[i]
          ) : null;
        }
        if (E) {
          for (let _ of R)
            queueMicrotask(() => {
              throw _;
            });
          throw E;
        }
      } finally {
        a = null, e[qt] = t, delete e.currentTarget, Qe(c), bt(p);
      }
    }
  }
}
const Hi = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function Ui(e) {
  return (
    /** @type {string} */
    Hi?.createHTML(e) ?? e
  );
}
function Gi(e) {
  var t = Pn("template");
  return ki(t, Ui(e.replaceAll("<!>", "<!---->"))), t.content;
}
function gt(e, t) {
  var r = (
    /** @type {Effect} */
    G
  );
  r.nodes === null && (r.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function T(e, t) {
  var r = (t & da) !== 0, n, s = !e.startsWith("<!>");
  return () => {
    if (I)
      return gt(L, null), L;
    n === void 0 && (n = Gi(s ? e : "<!>" + e), r || (n = /** @type {TemplateNode} */
    /* @__PURE__ */ wt(n)));
    var l = (
      /** @type {TemplateNode} */
      zi(n, !0)
    );
    if (r) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ wt(l)
      ), i = (
        /** @type {TemplateNode} */
        _l(l)
      );
      gt(a, i);
    } else
      gt(l, l);
    return l;
  };
}
function mn(e = "") {
  if (!I) {
    var t = Ti(e + "");
    return gt(t, t), t;
  }
  var r = L;
  return rt(r) !== ir ? (yt(r, r = ar()), $e(r)) : Pr(
    /** @type {Text} */
    r
  ), gt(r, r), r;
}
function nn() {
  if (I)
    return gt(L, null), L;
  var e = Sr(), t = Ri(""), r = Vt();
  return et(e, t), et(e, r), gt(t, r), e;
}
function g(e, t) {
  if (I) {
    var r = (
      /** @type {Effect & { nodes: EffectNodes }} */
      G
    );
    ((r.f & 32768) === 0 || r.nodes.end === null) && (r.nodes.end = L), zr();
    return;
  }
  e !== null && yt(
    e,
    /** @type {Node} */
    t
  );
}
var qi = 589824;
class Ki {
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
  #r = I ? L : null;
  /** @type {BoundaryProps} */
  #t;
  /** @type {((anchor: Node) => void)} */
  #s;
  /** @type {Effect} */
  #l;
  /** @type {Effect | null} */
  #a = null;
  /** @type {Effect | null} */
  #n = null;
  /** @type {Effect | null} */
  #i = null;
  /** @type {DocumentFragment | null} */
  #u = null;
  /**
   * The number of pending async deriveds/expressions. Public so that `pending()` can
   * create the `effect_pending` source with the current count
   */
  local_pending_count = 0;
  #R = !1;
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
  constructor(t, r, n, s) {
    this.#e = t, this.#t = r, this.#s = (l) => {
      var a = (
        /** @type {Effect} */
        G
      );
      a.b = this, a.f |= 128, n(l);
    }, this.parent = /** @type {Effect} */
    G.b, this.transform_error = s ?? this.parent?.transform_error ?? ((l) => l), this.#l = kn(() => {
      if (I) {
        const l = Cn(
          /** @type {TemplateNode} */
          this.#r
        );
        if (zr(), l.startsWith(cn)) {
          const i = JSON.parse(l.slice(cn.length));
          this.#v(i);
        } else
          this.#d();
      } else
        this.#p();
    }, qi), I && (this.#e = L);
  }
  #d() {
    var t = I;
    try {
      this.#a = Et(() => this.#s(this.#e));
    } catch (r) {
      t && Ze(!0), this.error(r);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #v(t) {
    const r = this.#t.failed, { reset: n, invoke_onerror: s } = this.#h(t);
    Sn(s), r && (this.#i = Et(() => {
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
    const s = () => {
      if (!this.#c()) {
        if (r) {
          Ea();
          return;
        }
        r = !0, n && $a(), this.#i !== null && Mt(this.#i, () => {
          this.#i = null;
        }), this.#E(() => {
          this.#p();
        });
      }
    };
    return { reset: s, invoke_onerror: () => {
      if (!this.#c())
        try {
          n = !0, this.#t.onerror?.(t, s), n = !1;
        } catch (a) {
          Ir(a, this.#l && this.#l.parent);
        }
    } };
  }
  #c() {
    return (this.#l.f & 33570816) !== 0;
  }
  #b() {
    this.#t.pending;
  }
  #p() {
    try {
      this.local_pending_count = 0, this.#a = Et(() => {
        this.#s(this.#e);
      });
      const n = Nn ? this.#t.pending : void 0;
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
    var r = G, n = P, s = Ie;
    bt(this.#l), Qe(this.#l), yr(this.#l.ctx);
    try {
      return Ke.ensure(), t();
    } finally {
      bt(r), Qe(n), yr(s);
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
    this.is_pending = !1, this.#n && Mt(this.#n, () => {
      this.#n = null;
    }), this.#u && (yt(this.#e, this.#u), this.#u = null);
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
  #w(t) {
  }
}
function b(e, t) {
  var r = t == null ? "" : typeof t == "object" ? `${t}` : t;
  r !== /** @type {any} */
  (e[vn] ??= zt(e)) && (e[vn] = r, Fi(e, `${r}`));
}
function gl(e, t) {
  return ml(e, t);
}
function ji(e, t) {
  t.intro = t.intro ?? !1;
  const r = t.target, n = I, s = L;
  try {
    for (var l = /* @__PURE__ */ wt(r); l && (rt(l) !== or || zt(l) !== Ns); )
      l = /* @__PURE__ */ tt(l);
    if (!l)
      throw mt;
    Ze(!0), $e(
      /** @type {Comment} */
      l
    );
    const a = ml(e, { ...t, anchor: l });
    return Ze(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((i) => i.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== mt && console.warn("Failed to hydrate: ", a), t.recover === !1 && Sa(), vl(r), Ze(!1), gl(e, t);
  } finally {
    Ze(n), $e(s);
  }
}
function ml(e, t) {
  return Wi(e, t);
}
function Wi(e, { target: t, anchor: r, props: n = {}, events: s, context: l, intro: a = !0, transformError: i, renderer: f }) {
  var o = void 0, u = li(() => {
    var c = r ?? /** @type {Text} */
    et(
      /** @type {Node} */
      t,
      Vt()
    );
    new Ki(
      /** @type {TemplateNode} */
      c,
      {
        pending: () => {
        }
      },
      (E) => {
        An({});
        var R = (
          /** @type {ComponentContext} */
          Ie
        );
        if (l && (R.c = l), s && (n.$$events = s), I && gt(
          /** @type {TemplateNode} */
          E,
          null
        ), o = e(E, n) || ks(), I && (G.nodes.end = L, L === null || rt(L) !== or || zt(L) !== Rn))
          throw kr(), mt;
        Fn();
      },
      i
    );
    var p = f ? null : Vi(
      /** @type {EventTarget} */
      t
    );
    return () => {
      if (p?.(), c !== r) {
        var E = hl(
          /** @type {Node} */
          c
        );
        E && Di(
          E,
          /** @type {ChildNode} */
          c
        );
      }
    };
  });
  return bn.set(o, u), o;
}
let bn = /* @__PURE__ */ new WeakMap();
function Zi(e, t) {
  const r = bn.get(e);
  return r ? (bn.delete(e), r(t)) : Promise.resolve();
}
class Ji {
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
  #s = /* @__PURE__ */ new Set();
  /**
   * Whether to pause (i.e. outro) on change, or destroy immediately.
   * This is necessary for `<svelte:element>`
   */
  #l = !0;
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
    this.anchor = t, this.#l = r, this.#a = Ls;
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
        Dr(n), this.#s.delete(r);
      else {
        var s = this.#t.get(r);
        s && (Dr(s.effect), this.#r.set(r, s.effect), this.#t.delete(r), Vn(
          /** @type {ChildNode} */
          _l(s.fragment)
        ), yt(this.anchor, s.fragment), n = s.effect, n.f &= -33554433);
      }
      this.#i(t);
      for (const [l, a] of this.#r) {
        if (l === r || this.#s.has(l)) continue;
        const i = () => {
          if (Array.from(this.#e.values()).includes(l)) {
            var o = Sr();
            Ks(a, o), et(o, Vt()), this.#t.set(l, { effect: a, fragment: o });
          } else
            Ve(a);
          this.#s.delete(l), this.#r.delete(l);
        };
        this.#l || !n ? (this.#s.add(l), Mt(a, i, !1)) : i();
      }
    }
  };
  /**
   * @param {Batch} batch
   */
  #i = (t) => {
    for (const n of this.#e.keys())
      (n === t || !n.linked) && this.#e.delete(n);
    const r = Array.from(this.#e.values());
    for (const [n, s] of this.#t)
      r.includes(n) || (Ve(s.effect), this.#t.delete(n));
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
    ), s = cl();
    if (r && !this.#r.has(t) && !this.#t.has(t))
      if (s) {
        var l = Sr(), a = Vt();
        et(l, a);
        var i = Et(() => r(a));
        i.f |= 33554432, n.unskip_new_effect(i), this.#t.set(t, { effect: i, fragment: l });
      } else
        this.#r.set(
          t,
          Et(() => r(this.anchor))
        );
    if (this.#e.set(n, t), s) {
      for (const [o, u] of this.#r)
        o === t ? n.unskip_effect(u) : n.skip_effect(u);
      for (const [o, u] of this.#t)
        o === t ? n.unskip_effect(u.effect) : n.skip_effect(u.effect);
      n.oncommit(this.#n), n.ondiscard(this.#i);
    } else if (I && (this.anchor = L), this.#n(n), n !== null && n.has_skipped_branches) {
      var f = this.#r.get(t);
      f !== void 0 && n.unskip_effect(f);
    }
  }
}
function Q(e, t, r = !1) {
  var n;
  I && (n = L, zr());
  var s = new Ji(e), l = r ? 65536 : 0;
  function a(i, f) {
    if (I) {
      var o = Cn(
        /** @type {TemplateNode} */
        n
      );
      if (i !== parseInt(o.substring(1))) {
        var u = dn();
        $e(u), s.anchor = u, Ze(!1), s.ensure(i, f), Ze(!0);
        return;
      }
    }
    s.ensure(i, f);
  }
  kn(() => {
    var i = !1;
    t((f, o = 0) => {
      i = !0, a(o, f);
    }), i || a(-1, null);
  }, l);
}
const _s = [...` 	
\r\f \v\uFEFF`];
function Xi(e, t, r) {
  var n = e == null ? "" : "" + e;
  if (t && (n = n ? n + " " + t : t), r) {
    for (var s of Object.keys(r))
      if (r[s])
        n = n ? n + " " + s : s;
      else if (n.length)
        for (var l = s.length, a = 0; (a = n.indexOf(s, a)) >= 0; ) {
          var i = a + l;
          (a === 0 || _s.includes(n[a - 1])) && (i === n.length || _s.includes(n[i])) ? n = (a === 0 ? "" : n.substring(0, a)) + n.substring(i + 1) : a = i;
        }
  }
  return n === "" ? null : n;
}
function hs(e, t = !1) {
  var r = t ? " !important;" : ";", n = "";
  for (var s of Object.keys(e)) {
    var l = e[s];
    l != null && l !== "" && (n += " " + s + ": " + l + r);
  }
  return n;
}
function Qi(e, t) {
  if (t) {
    var r = "", n, s;
    return Array.isArray(t) ? (n = t[0], s = t[1]) : n = t, n && (r += hs(n)), s && (r += hs(s, !0)), r = r.trim(), r === "" ? null : r;
  }
  return String(e);
}
function ht(e, t) {
  return t;
}
function eo(e, t, r) {
  for (var n = [], s = t.length, l, a = 0; a < s; a++) {
    let u = t[a];
    Mt(
      u,
      () => {
        if (l) {
          if (l.pending.delete(u), l.done.add(u), l.pending.size === 0) {
            var c = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            wn(e, $r(l.done)), c.delete(l), c.size === 0 && (e.outrogroups = null);
          }
        } else
          n.push(u);
      },
      !1
    );
  }
  if (n.length === s) {
    var i = r !== null && e.pending.size === 0;
    if (i) {
      var f = (
        /** @type {Element} */
        r
      ), o = (
        /** @type {Element} */
        hl(f)
      );
      vl(o), et(o, f), e.items.clear();
    }
    wn(e, t, !i);
  } else {
    l = {
      pending: new Set(t),
      done: new Set(n)
    };
    for (const u of n)
      l.pending.delete(u);
    (e.outrogroups ??= /* @__PURE__ */ new Set()).add(l);
  }
}
function bl(e) {
  var t = /* @__PURE__ */ new Set();
  for (const r of e.pending.values())
    for (const n of r)
      t.add(
        /** @type {EachItem} */
        e.items.get(n).e
      );
  return t;
}
function wn(e, t, r = !0) {
  for (var n = e.pending.size > 0 ? bl(e) : void 0, s = 0; s < t.length; s++) {
    var l = t[s];
    if (n?.has(l)) {
      l.f |= 33554432;
      const a = Sr();
      Ks(l, a), l !== e.effect.last && (Ue(e, l.prev, l.next), Ue(e, e.effect.last, l), Ue(e, l, null));
    } else
      Ve(t[s], r);
  }
}
function to(e, t) {
  if (e.outrogroups !== null) {
    for (const r of e.outrogroups)
      if (r.pending.has(t) || r.done.has(t)) return !0;
  }
  return !1;
}
var ps = /* @__PURE__ */ new WeakMap(), Es = {};
function gs() {
  var e = ps.get(Es);
  if (e) return e;
  var t = Vt();
  return ps.set(Es, t), t;
}
function ze(e, t, r, n, s, l = null) {
  var a = e, i = /* @__PURE__ */ new Map(), f = (t & Cs) !== 0;
  if (f) {
    var o = (
      /** @type {Element} */
      e
    );
    a = I ? $e(/* @__PURE__ */ wt(o)) : (
      /** @type {Text} */
      et(o, Vt())
    );
  }
  I && zr();
  var u = null, c = /* @__PURE__ */ Va(() => {
    var D = r();
    return (
      /** @type {V[]} */
      Or(D) ? D : D == null ? [] : $r(D)
    );
  }), p = /* @__PURE__ */ new Map(), E = !0;
  function R(D) {
    if ((x.effect.f & 16384) === 0) {
      x.pending.delete(D);
      var S = v(c);
      x.fallback = u, ro(x, S, a, t, n), u !== null && (S.length === 0 ? (u.f & 33554432) === 0 ? Dr(u) : (u.f ^= 33554432, Kt(u, null, a)) : Mt(u, () => {
        u = null;
      })), _();
    }
  }
  function O(D) {
    x.pending.delete(D), (x.effect.f & 16384) === 0 && _();
  }
  function _() {
    for (var D, S = x.effect.last; S !== null; ) {
      var U = S.prev;
      if ((S.f & 32) !== 0 && S !== u) {
        if ((S.f & 33554432) === 0) break;
        D ??= bl(x), !D.has(S) && !to(x, S) && Ve(S);
      }
      S = U;
    }
  }
  var F = kn(() => {
    var D = (
      /** @type {V[]} */
      v(c)
    ), S = D.length;
    let U = !1;
    if (I) {
      var re = Cn(a) === Ds;
      re !== (S === 0) && (a = dn(), $e(a), Ze(!1), U = !0);
    }
    for (var H = /* @__PURE__ */ new Set(), M = (
      /** @type {Batch} */
      te
    ), he = cl(), le = 0; le < S; le += 1) {
      I && rt(L) === or && zt(L) === Rn && (a = /** @type {Comment} */
      L, U = !0, Ze(!1));
      var ae = D[le], Le = n(ae, le), ce = E ? null : i.get(Le);
      ce ? (ce.v && Rr(ce.v, ae), ce.i && Rr(ce.i, le), he && M.unskip_effect(ce.e)) : (ce = no(
        i,
        E ? a : gs(),
        ae,
        Le,
        le,
        s,
        t,
        r
      ), E || (ce.e.f |= 33554432, he && M.unskip_new_effect(ce.e)), i.set(Le, ce)), H.add(Le);
    }
    if (S === 0 && l && !u && (E ? u = Et(() => l(a)) : (u = Et(() => l(gs())), u.f |= 33554432, he && M.unskip_new_effect(u))), he && u !== null && (S === 0 ? M.unskip_effect(u) : M.skip_effect(u)), S > H.size && Ca(), I && S > 0 && $e(dn()), !E) {
      if (p.set(M, H), he) {
        for (const [pe, nt] of i)
          H.has(pe) || M.skip_effect(nt.e);
        M.oncommit(R), M.ondiscard(O);
      } else if (R(M), M !== null && M.has_skipped_branches) {
        for (const pe of H) {
          var Ye = i.get(pe);
          Ye !== void 0 && M.unskip_effect(Ye.e);
        }
        S === 0 && u !== null && M.unskip_effect(u);
      }
    }
    U && Ze(!0), v(c);
  }), x = { effect: F, flags: t, items: i, pending: p, outrogroups: null, fallback: u };
  E = !1, I && (a = L);
}
function Gt(e) {
  for (; e !== null && (e.f & 32) === 0; )
    e = e.next;
  return e;
}
function ro(e, t, r, n, s) {
  var l = (n & va) !== 0, a = t.length, i = e.items, f = Gt(e.effect.first), o, u = null, c, p = [], E = [], R, O, _, F;
  if (l)
    for (F = 0; F < a; F += 1)
      R = t[F], O = s(R, F), _ = /** @type {EachItem} */
      i.get(O).e, (_.f & 33554432) === 0 && (_.nodes?.a?.measure(), (c ??= /* @__PURE__ */ new Set()).add(_));
  for (F = 0; F < a; F += 1) {
    if (R = t[F], O = s(R, F), _ = /** @type {EachItem} */
    i.get(O).e, e.outrogroups !== null)
      for (const ae of e.outrogroups)
        ae.pending.delete(_), ae.done.delete(_);
    if ((_.f & 8192) !== 0 && (Dr(_), l && (_.nodes?.a?.unfix(), (c ??= /* @__PURE__ */ new Set()).delete(_))), (_.f & 33554432) !== 0)
      if (_.f ^= 33554432, _ === f)
        Kt(_, null, r);
      else {
        var x = u ? u.next : f;
        _ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), Ue(e, u, _), Ue(e, _, x), Kt(_, x, r), u = _, p = [], E = [], f = Gt(u.next);
        continue;
      }
    if (_ !== f) {
      if (o !== void 0 && o.has(_)) {
        if (p.length < E.length) {
          var D = E[0], S;
          u = D.prev;
          var U = p[0], re = p[p.length - 1];
          for (S = 0; S < p.length; S += 1)
            Kt(p[S], D, r);
          for (S = 0; S < E.length; S += 1)
            o.delete(E[S]);
          Ue(e, U.prev, re.next), Ue(e, u, U), Ue(e, re, D), f = D, u = re, F -= 1, p = [], E = [];
        } else
          o.delete(_), Kt(_, f, r), Ue(e, _.prev, _.next), Ue(e, _, u === null ? e.effect.first : u.next), Ue(e, u, _), u = _;
        continue;
      }
      for (p = [], E = []; f !== null && f !== _; )
        (o ??= /* @__PURE__ */ new Set()).add(f), E.push(f), f = Gt(f.next);
      if (f === null)
        continue;
    }
    (_.f & 33554432) === 0 && p.push(_), u = _, f = Gt(_.next);
  }
  if (e.outrogroups !== null) {
    for (const ae of e.outrogroups)
      ae.pending.size === 0 && (wn(e, $r(ae.done)), e.outrogroups?.delete(ae));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (f !== null || o !== void 0) {
    var H = [];
    if (o !== void 0)
      for (_ of o)
        (_.f & 8192) === 0 && H.push(_);
    for (; f !== null; )
      (f.f & 8192) === 0 && f !== e.fallback && H.push(f), f = Gt(f.next);
    var M = H.length;
    if (M > 0) {
      var he = (n & Cs) !== 0 && a === 0 ? r : null;
      if (l) {
        for (F = 0; F < M; F += 1) {
          var le = H[F].nodes?.a;
          le?.measure(), le?.capture_size();
        }
        for (F = 0; F < M; F += 1) H[F].nodes?.a?.set_position();
        for (F = 0; F < M; F += 1) H[F].nodes?.a?.set_transform();
      }
      eo(e, H, he);
    }
  }
  l && Sn(() => {
    if (c !== void 0)
      for (_ of c)
        _.nodes?.a?.apply();
  });
}
function no(e, t, r, n, s, l, a, i) {
  var f = (a & ua) !== 0 ? (a & ca) === 0 ? /* @__PURE__ */ Bs(r, !1, !1) : Tr(r) : null, o = (a & fa) !== 0 ? Tr(s) : null;
  return {
    v: f,
    i: o,
    e: Et(() => (l(t, f ?? r, o ?? s, i), () => {
      e.delete(n);
    }))
  };
}
function Kt(e, t, r) {
  if (e.nodes)
    for (var n = e.nodes.start, s = e.nodes.end, l = t && (t.f & 33554432) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : r; n !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ tt(n)
      );
      if (yt(l, n), n === s)
        return;
      n = a;
    }
}
function Ue(e, t, r) {
  t === null ? e.effect.first = r : t.next = r, r === null ? e.effect.last = t : r.prev = t;
}
function wl(e, t) {
  Vs(() => {
    e = G?.parent?.nodes?.start ?? e;
    var r = e.getRootNode(), n = (
      /** @type {ShadowRoot} */
      r.host ? (
        /** @type {ShadowRoot} */
        r
      ) : (
        /** @type {Document} */
        r.head ?? /** @type {Document} */
        r.ownerDocument.head
      )
    );
    if (!/** @type {Element} */
    n.querySelector("#" + t.hash)) {
      const s = Pn("style");
      s.id = t.hash, Ai(s, t.code), et(n, s);
    }
  });
}
function yn(e, t, r, n, s, l) {
  var a = (
    /** @type {any} */
    e[un]
  );
  if (I || a !== r || a === void 0 || // for edge case of `class={undefined}`
  // custom renderers only deal in attributes, so rather than toggling individual classes
  // (which would mean editing the `class` attribute), always set the whole thing
  Dn) {
    var i = Xi(r, n, l);
    (!I || i !== Mr(e, "class")) && (i == null ? Vr(e, "class") : e.className = i), e[un] = r;
  } else if (l && s !== l)
    for (var f in l) {
      var o = !!l[f];
      (s == null || o !== !!s[f]) && Yi(
        /** @type {HTMLElement} */
        e,
        f,
        o
      );
    }
  return l;
}
function sn(e, t = {}, r, n) {
  for (var s in r) {
    var l = r[s];
    t[s] !== l && (r[s] == null ? Ii(
      /** @type {HTMLElement} */
      e,
      s
    ) : $i(
      /** @type {HTMLElement} */
      e,
      s,
      l,
      n
    ));
  }
}
function ms(e, t, r, n) {
  var s = (
    /** @type {any} */
    e[fn]
  );
  if (I || s !== t || Dn) {
    var l = Qi(t, n);
    (!I || l !== Mr(e, "style")) && (l == null ? Vr(e, "style") : Li(
      /** @type {HTMLElement} */
      e,
      l
    )), e[fn] = t;
  } else n && (Array.isArray(n) ? (sn(e, r?.[0], n[0]), sn(e, r?.[1], n[1], "important")) : sn(e, r, n));
  return n;
}
function so(e, t) {
  t ? Si(e, "selected") || dl(e, "selected", "") : Vr(e, "selected");
}
function lo(e, t) {
  var r = e.__defaultValue, n = e.multiple, s = n ? r ?? [] : null;
  if (!(n && !Or(s))) {
    e.selectedIndex;
    for (var l of e.options) {
      var a = Pt(l);
      so(
        l,
        n ? (
          /** @type {any[]} */
          s.includes(a)
        ) : ol(a, r)
      );
    }
  }
}
function yl(e, t, r = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!Or(t))
      return pa();
    for (var n of e.options)
      n.selected = t.includes(Pt(n));
    return;
  }
  for (n of e.options) {
    var s = Pt(n);
    if (ol(s, t)) {
      n.selected = !0;
      return;
    }
  }
  (!r || t !== void 0) && (e.selectedIndex = -1);
}
function ao(e) {
  var t = new MutationObserver((r) => {
    r.every(oo) || ("__defaultValue" in e && lo(e), "__value" in e && yl(e, e.__value));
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
  }), ni(() => {
    t.disconnect();
  });
}
function io(e, t, r = t) {
  var n = /* @__PURE__ */ new WeakSet(), s = !0;
  vi(e, "change", (l) => {
    var a = l ? "[selected]" : ":checked", i;
    if (e.multiple)
      i = [].map.call(e.querySelectorAll(a), Pt);
    else {
      var f = e.querySelector(a) ?? // will fall back to first non-disabled option if no option is selected
      e.querySelector("option:not([disabled])");
      i = f && Pt(f);
    }
    r(i), e.__value = i, te !== null && n.add(te);
  }), Vs(() => {
    var l = t();
    if (!(e === document.activeElement && n.has(
      /** @type {Batch} */
      Te
    ))) {
      if (yl(e, l, s), s && l === void 0) {
        var a = e.querySelector(":checked");
        a !== null && (l = Pt(a), r(l));
      }
      e.__value = l, s = !1;
    }
  });
}
function Pt(e) {
  return "__value" in e ? e.__value : e.value;
}
function oo(e) {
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
const uo = /* @__PURE__ */ Symbol("is custom element"), fo = /* @__PURE__ */ Symbol("is html"), vo = oa ? "link" : "LINK";
function xn(e, t, r, n) {
  var s = co(e);
  if (!(I && (s[t] = Mr(e, t), t === "src" || t === "srcset" || t === "href" && Mn(e) === vo))) {
    var l = s[t];
    l !== (s[t] = r) && (r == null ? Vr(e, t) : typeof r != "string" && _o(e).has(t) ? e[t] = r : I && (typeof r == "number" || typeof r == "boolean") && l === String(r) || dl(e, t, r));
  }
}
function co(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[Rs] ??= {
      [uo]: Mn(e).includes("-"),
      [fo]: e.namespaceURI === _a
    }
  );
}
var bs = /* @__PURE__ */ new Map();
function _o(e) {
  var t = Mr(e, "is"), r = t || Mn(e), n = bs.get(r);
  if (n) return n;
  n = /* @__PURE__ */ new Set(), (!customElements || !(t || r.includes("-")) || customElements.get(t || r.toLowerCase())) && bs.set(r, n);
  for (var s, l = e, a = Element.prototype; a !== l; ) {
    s = ma(l);
    for (var i in s)
      s[i].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      i !== "innerHTML" && i !== "textContent" && i !== "innerText" && n.add(i);
    l = Fs(l);
  }
  return n;
}
function mr(e, t, r, n) {
  var s = (
    /** @type {V} */
    n
  ), l = !0, a = () => (l && (l = !1, s = /** @type {V} */
  n), s), i;
  i = /** @type {V} */
  e[t], i === void 0 && n !== void 0 && (i = a());
  var f;
  f = () => {
    var c = (
      /** @type {V} */
      e[t]
    );
    return c === void 0 ? a() : (l = !0, c);
  };
  var o = /* @__PURE__ */ Lr(f), u = (
    /** @type {Effect} */
    G
  );
  return (
    /** @type {() => V} */
    (function(c, p) {
      if (arguments.length > 0) {
        const E = p ? v(o) : c;
        return $(o, E), s !== void 0 && (s = E), c;
      }
      return (u.f & 16384) !== 0 ? o.v : v(o);
    })
  );
}
function ho(e) {
  return new po(e);
}
class po {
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
    var r = /* @__PURE__ */ new Map(), n = (a, i) => {
      var f = /* @__PURE__ */ Bs(i, !1, !1);
      return r.set(a, f), f;
    };
    const s = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, i) {
          return v(r.get(i) ?? n(i, Reflect.get(a, i)));
        },
        has(a, i) {
          return i === ia ? !0 : (v(r.get(i) ?? n(i, Reflect.get(a, i))), Reflect.has(a, i));
        },
        set(a, i, f) {
          return $(r.get(i) ?? n(i, f), f), Reflect.set(a, i, f);
        }
      }
    ), l = {
      target: t.target,
      anchor: t.anchor,
      props: s,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    };
    this.#r = t.hydrate ? ji(t.component, l) : gl(t.component, l), (!t?.props?.$$host || t.sync === !1) && Qt(), this.#e = s.$$events;
    for (const a of Object.keys(this.#r))
      a === "$set" || a === "$destroy" || a === "$on" || tr(this, a, {
        get() {
          return this.#r[a];
        },
        /** @param {any} value */
        set(i) {
          this.#r[a] = i;
        },
        enumerable: !0
      });
    this.#r.$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(s, a);
    }, this.#r.$destroy = () => {
      Zi(this.#r);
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
    const n = (...s) => r.call(this, ...s);
    return this.#e[t].push(n), () => {
      this.#e[t] = this.#e[t].filter(
        /** @param {any} fn */
        (s) => s !== n
      );
    };
  }
  $destroy() {
    this.#r.$destroy();
  }
}
let xl;
typeof HTMLElement == "function" && (xl = class extends HTMLElement {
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
      let t = function(s) {
        return (l) => {
          const a = Pn("slot");
          s !== "default" && (a.name = s), g(l, a);
        };
      };
      var e = t;
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const r = {}, n = Eo(this);
      for (const s of this.$$s)
        s in n && (s === "default" && !this.$$d.children ? (this.$$d.children = t(s), r.default = !0) : r[s] = t(s));
      for (const s of this.attributes) {
        const l = this.$$g_p(s.name);
        l in this.$$d || (this.$$d[l] = br(l, s.value, this.$$p_d, "toProp"));
      }
      for (const s in this.$$p_d)
        !(s in this.$$d) && this[s] !== void 0 && (this.$$d[s] = this[s], delete this[s]);
      this.$$c = ho({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: r,
          $$host: this
        }
      }), this.$$me = si(() => {
        ai(() => {
          this.$$r = !0;
          for (const s of wr(this.$$c)) {
            if (!this.$$p_d[s]?.reflect) continue;
            this.$$d[s] = this.$$c[s];
            const l = br(
              s,
              this.$$d[s],
              this.$$p_d,
              "toAttribute"
            );
            l == null ? this.removeAttribute(this.$$p_d[s].attribute || s) : this.setAttribute(this.$$p_d[s].attribute || s, l);
          }
          this.$$r = !1;
        });
      });
      for (const s in this.$$l)
        for (const l of this.$$l[s]) {
          const a = this.$$c.$on(s, l);
          this.$$l_u.set(l, a);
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
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = br(e, r, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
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
    return wr(this.$$p_d).find(
      (t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e
    ) || e;
  }
});
function br(e, t, r, n) {
  const s = r[e]?.type;
  if (t = s === "Boolean" && typeof t != "boolean" ? t != null : t, !n || !r[e])
    return t;
  if (n === "toAttribute")
    switch (s) {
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
    switch (s) {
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
function Eo(e) {
  const t = {};
  return e.childNodes.forEach((r) => {
    t[
      /** @type {Element} node */
      r.slot || "default"
    ] = !0;
  }), t;
}
function Tl(e, t, r, n, s, l) {
  let a = class extends xl {
    constructor() {
      super(e, r, s), this.$$p_d = t;
    }
    static get observedAttributes() {
      return wr(t).map(
        (i) => (t[i].attribute || i).toLowerCase()
      );
    }
  };
  return wr(t).forEach((i) => {
    tr(a.prototype, i, {
      get() {
        return this.$$c && i in this.$$c ? this.$$c[i] : this.$$d[i];
      },
      set(f) {
        f = br(i, f, t), this.$$d[i] = f;
        var o = this.$$c;
        if (o) {
          var u = ct(o, i)?.get;
          u ? o[i] = f : o.$set({ [i]: f });
        }
      }
    });
  }), n.forEach((i) => {
    tr(a.prototype, i, {
      get() {
        return this.$$c?.[i];
      }
    });
  }), e.element = /** @type {any} */
  a, a;
}
class er extends Error {
  constructor(t, r) {
    super(r), this.status = t;
  }
  status;
}
function go(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) + (/[.!?]$/.test(e) ? "" : ".") : "";
}
const mo = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;
async function at(e, t, r) {
  if (!mo.test(e) || !t.startsWith("/"))
    throw new er(0, "Die Adresse der Schnittstelle ist ungültig.");
  let n;
  try {
    n = await fetch(e + t, { method: "GET", credentials: "same-origin", signal: r });
  } catch (l) {
    throw r?.aborted ? l : new er(0, "Keine Verbindung zum Server.");
  }
  let s = null;
  try {
    s = await n.json();
  } catch {
  }
  if (!n.ok) {
    const l = n.status === 401 ? "Die Sitzung ist abgelaufen. Bitte neu anmelden." : typeof s?.error == "string" && s.error ? s.error : `Fehler ${n.status}`;
    throw new er(n.status, go(l));
  }
  return s;
}
const Rl = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
function Dt(e) {
  if (e == null || !Number.isFinite(e) || e < 0) return "–";
  const t = ["B", "KiB", "MiB", "GiB", "TiB"];
  let r = e, n = 0;
  for (; r >= 1024 && n < t.length - 1; )
    r /= 1024, n++;
  return `${n === 0 ? String(Math.round(r)) : Rl.format(r)} ${t[n]}`;
}
function ln(e) {
  return e == null || !Number.isFinite(e) ? "–" : `${Rl.format(e)} %`;
}
function Tn(e) {
  if (!e) return "–";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
}
function Cl(e) {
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
function Nl(e) {
  return e.publicPort ? `${e.ip ? e.ip + ":" : ""}${e.publicPort} → ${e.privatePort}/${e.type}` : `${e.privatePort}/${e.type}`;
}
const bo = /(PASS|SECRET|TOKEN|KEY|CRED|AUTH|PRIVATE|COOKIE|SESSION|SIGNATURE|SALT|CERT)/i, wo = /:\/\/[^/\s:@]+:[^/\s@]*@/, yo = "••••••••";
function xo(e) {
  const t = e.indexOf("="), r = t < 0 ? e : e.slice(0, t), n = t < 0 ? "" : e.slice(t + 1), s = bo.test(r) || wo.test(n);
  return { name: r, value: s && n !== "" ? yo : n, secret: s };
}
function ws(e) {
  return e == null || !Number.isFinite(e) ? 0 : Math.max(0, Math.min(100, e));
}
var an = /* @__PURE__ */ T('<p class="muted svelte-oz3sn8" role="status">Lädt …</p>'), ys = /* @__PURE__ */ T('<div class="alert svelte-oz3sn8" role="alert"><p class="svelte-oz3sn8"> </p> <button class="btn svelte-oz3sn8" type="button">Erneut versuchen</button></div>'), To = /* @__PURE__ */ T('<span class="badge warn svelte-oz3sn8">Ja, voller Zugriff auf den Server</span>'), Ro = /* @__PURE__ */ T('<div class="meters svelte-oz3sn8"><div><div class="row svelte-oz3sn8"><span>Prozessor</span><strong> </strong></div> <div class="meter svelte-oz3sn8" role="img"><span class="svelte-oz3sn8"></span></div></div> <div><div class="row svelte-oz3sn8"><span>Arbeitsspeicher</span><strong> </strong></div> <div class="meter svelte-oz3sn8" role="img"><span class="svelte-oz3sn8"></span></div></div></div> <dl class="kv svelte-oz3sn8"><dt class="svelte-oz3sn8">Netzwerk empfangen</dt><dd class="svelte-oz3sn8"> </dd> <dt class="svelte-oz3sn8">Netzwerk gesendet</dt><dd class="svelte-oz3sn8"> </dd> <dt class="svelte-oz3sn8">Prozesse</dt><dd class="svelte-oz3sn8"> </dd></dl> <p class="muted small svelte-oz3sn8">Wird alle 5 Sekunden aktualisiert.</p>', 1), Co = /* @__PURE__ */ T('<p class="alert svelte-oz3sn8" role="alert"> </p>'), No = /* @__PURE__ */ T('<section class="panel svelte-oz3sn8"><h3 class="svelte-oz3sn8">Auslastung</h3> <!></section>'), Do = /* @__PURE__ */ T('<p class="muted svelte-oz3sn8">Keine Ports veröffentlicht.</p>'), Ao = /* @__PURE__ */ T('<li class="mono svelte-oz3sn8"> </li>'), xs = /* @__PURE__ */ T('<ul class="list svelte-oz3sn8"></ul>'), Fo = /* @__PURE__ */ T('<p class="muted svelte-oz3sn8">Mit keinem Netzwerk verbunden.</p>'), So = /* @__PURE__ */ T('<span class="mono muted svelte-oz3sn8"> </span>'), ko = /* @__PURE__ */ T("<li> <!></li>"), zo = /* @__PURE__ */ T('<p class="muted svelte-oz3sn8">Keine Einhängungen.</p>'), Oo = /* @__PURE__ */ T('<tr><td class="svelte-oz3sn8"> </td><td class="mono svelte-oz3sn8"> </td><td class="mono svelte-oz3sn8"> </td><td class="svelte-oz3sn8"> </td></tr>'), $o = /* @__PURE__ */ T('<div class="table-wrap svelte-oz3sn8"><table class="svelte-oz3sn8"><thead><tr><th class="svelte-oz3sn8">Art</th><th class="svelte-oz3sn8">Quelle</th><th class="svelte-oz3sn8">Ziel im Container</th><th class="svelte-oz3sn8">Zugriff</th></tr></thead><tbody></tbody></table></div>'), Io = /* @__PURE__ */ T('<p class="muted svelte-oz3sn8">Keine Umgebungsvariablen gesetzt.</p>'), Lo = /* @__PURE__ */ T('<span class="badge muted svelte-oz3sn8">verborgen</span>'), Yo = /* @__PURE__ */ T('<dt class="mono svelte-oz3sn8"> </dt> <dd class="mono svelte-oz3sn8"> <!></dd>', 1), Bo = /* @__PURE__ */ T('<dl class="kv svelte-oz3sn8"></dl> <p class="muted small svelte-oz3sn8">Werte, die Zugangsdaten enthalten könnten, werden nie angezeigt.</p>', 1), Po = /* @__PURE__ */ T('<section class="panel svelte-oz3sn8"><h2 class="svelte-oz3sn8"> <span> </span></h2> <dl class="kv svelte-oz3sn8"><dt class="svelte-oz3sn8">Image</dt><dd class="svelte-oz3sn8"> </dd> <dt class="svelte-oz3sn8">Kennung</dt><dd class="mono svelte-oz3sn8"> </dd> <dt class="svelte-oz3sn8">Erstellt</dt><dd class="svelte-oz3sn8"> </dd> <dt class="svelte-oz3sn8">Neustart-Richtlinie</dt><dd class="svelte-oz3sn8"> </dd> <dt class="svelte-oz3sn8">Netzwerkmodus</dt><dd class="svelte-oz3sn8"> </dd> <dt class="svelte-oz3sn8">Privilegiert</dt><dd class="svelte-oz3sn8"><!></dd></dl></section> <!> <section class="panel svelte-oz3sn8"><h3 class="svelte-oz3sn8">Ports</h3> <!></section> <section class="panel svelte-oz3sn8"><h3 class="svelte-oz3sn8">Netzwerke</h3> <!></section> <section class="panel svelte-oz3sn8"><h3 class="svelte-oz3sn8">Einhängungen</h3> <!></section> <section class="panel svelte-oz3sn8"><h3 class="svelte-oz3sn8">Grenzen</h3> <dl class="kv svelte-oz3sn8"><dt class="svelte-oz3sn8">Arbeitsspeicher</dt><dd class="svelte-oz3sn8"> </dd> <dt class="svelte-oz3sn8">Prozessorkerne</dt><dd class="svelte-oz3sn8"> </dd> <dt class="svelte-oz3sn8">Prozesse</dt><dd class="svelte-oz3sn8"> </dd></dl></section> <section class="panel svelte-oz3sn8"><h3 class="svelte-oz3sn8">Umgebungsvariablen</h3> <!></section>', 1), Mo = /* @__PURE__ */ T('<p class="muted small svelte-oz3sn8">Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>'), Vo = /* @__PURE__ */ T('<p class="muted svelte-oz3sn8">Das Protokoll ist leer.</p>'), Ho = /* @__PURE__ */ T('<pre class="log svelte-oz3sn8" tabindex="0" aria-label="Protokoll des Containers"> </pre>'), Uo = /* @__PURE__ */ T("<!> <!>", 1), Go = /* @__PURE__ */ T('<div class="bar svelte-oz3sn8"><button class="btn svelte-oz3sn8" type="button">← Zurück zur Liste</button> <button class="btn svelte-oz3sn8" type="button">Aktualisieren</button></div> <!> <!> <section class="panel svelte-oz3sn8"><div class="row svelte-oz3sn8"><h3 class="svelte-oz3sn8">Protokoll</h3> <label class="tail svelte-oz3sn8">Letzte Zeilen <select class="svelte-oz3sn8"><option>100</option><option>200</option><option>500</option><option>1000</option></select></label></div> <!></section>', 1);
const qo = {
  hash: "svelte-oz3sn8",
  code: ":host {display:block;}.bar.svelte-oz3sn8 {display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;}.panel.svelte-oz3sn8 {background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px;}h2.svelte-oz3sn8, h3.svelte-oz3sn8 {margin:0 0 10px;font-size:1.05rem;}h2.svelte-oz3sn8 {font-size:1.2rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}.row.svelte-oz3sn8 {display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;}.kv.svelte-oz3sn8 {display:grid;grid-template-columns:minmax(120px, max-content) 1fr;gap:6px 18px;margin:0;}.kv.svelte-oz3sn8 dt:where(.svelte-oz3sn8) {color:var(--nx-muted, #697584);}.kv.svelte-oz3sn8 dd:where(.svelte-oz3sn8) {margin:0;overflow-wrap:anywhere;}.mono.svelte-oz3sn8 {font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:0.9em;}.muted.svelte-oz3sn8 {color:var(--nx-muted, #697584);}.small.svelte-oz3sn8 {font-size:0.85em;margin:8px 0 0;}.list.svelte-oz3sn8 {margin:0;padding-left:18px;}.badge.svelte-oz3sn8 {display:inline-block;padding:2px 10px;border-radius:99px;font-size:0.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e);}.badge.ok.svelte-oz3sn8 {background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);}.badge.warn.svelte-oz3sn8 {background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117);}.badge.bad.svelte-oz3sn8 {background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);}.meters.svelte-oz3sn8 {display:grid;gap:14px;margin-bottom:14px;}.meter.svelte-oz3sn8 {height:10px;border-radius:99px;background:var(--nx-line, #e2e7ec);overflow:hidden;margin-top:4px;}.meter.svelte-oz3sn8 span:where(.svelte-oz3sn8) {display:block;height:100%;background:var(--nx-accent, #286854);}.table-wrap.svelte-oz3sn8 {overflow-x:auto;}table.svelte-oz3sn8 {width:100%;border-collapse:collapse;}th.svelte-oz3sn8, td.svelte-oz3sn8 {text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top;}th.svelte-oz3sn8 {color:var(--nx-muted, #697584);font-weight:600;font-size:0.85rem;}.alert.svelte-oz3sn8 {background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px;}.alert.svelte-oz3sn8 p:where(.svelte-oz3sn8) {margin:0 0 8px;}.btn.svelte-oz3sn8 {min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer;}.btn.svelte-oz3sn8:hover {border-color:var(--nx-accent, #286854);}.btn.svelte-oz3sn8:focus-visible, select.svelte-oz3sn8:focus-visible, .log.svelte-oz3sn8:focus-visible {outline:2px solid var(--nx-accent, #286854);outline-offset:2px;}.tail.svelte-oz3sn8 {display:flex;align-items:center;gap:8px;color:var(--nx-muted, #697584);}select.svelte-oz3sn8 {min-height:36px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;padding:0 8px;}.log.svelte-oz3sn8 {margin:10px 0 0;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--nx-bg, #f5f6f8);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius-sm, 8px);padding:12px;font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:0.85rem;}"
};
function Dl(e, t) {
  An(t, !0), wl(e, qo);
  let r = mr(t, "apiBase"), n = mr(t, "id"), s = mr(t, "onback"), l = /* @__PURE__ */ K(null), a = /* @__PURE__ */ K("loading"), i = /* @__PURE__ */ K(""), f = /* @__PURE__ */ K(0), o = /* @__PURE__ */ K(null), u = /* @__PURE__ */ K(""), c = /* @__PURE__ */ K(200), p = /* @__PURE__ */ K(null), E = /* @__PURE__ */ K("loading"), R = /* @__PURE__ */ K(""), O = /* @__PURE__ */ K(0);
  const _ = (w, C) => w instanceof er ? w.message : C;
  gr(() => {
    const w = r(), C = n();
    v(f);
    const N = new AbortController();
    return $(a, "loading"), $(i, ""), at(w, `/containers/${encodeURIComponent(C)}`, N.signal).then((k) => {
      $(l, k, !0), $(a, "ready");
    }).catch((k) => {
      N.signal.aborted || ($(i, _(k, "Der Container konnte nicht geladen werden."), !0), $(a, "error"));
    }), () => N.abort();
  }), gr(() => {
    const w = r(), C = n();
    if (!(v(l)?.state === "running")) {
      $(o, null), $(u, "");
      return;
    }
    const k = new AbortController(), B = async () => {
      try {
        $(o, await at(w, `/containers/${encodeURIComponent(C)}/stats`, k.signal), !0), $(u, "");
      } catch (Ee) {
        k.signal.aborted || $(u, _(Ee, "Die Auslastung konnte nicht geladen werden."), !0);
      }
    };
    B();
    const ue = setInterval(B, 5e3);
    return () => {
      k.abort(), clearInterval(ue);
    };
  }), gr(() => {
    const w = r(), C = n(), N = v(c);
    v(O);
    const k = new AbortController();
    return $(E, "loading"), $(R, ""), at(w, `/containers/${encodeURIComponent(C)}/logs?tail=${N}`, k.signal).then((B) => {
      $(p, B, !0), $(E, "ready");
    }).catch((B) => {
      k.signal.aborted || ($(R, _(B, "Das Protokoll konnte nicht geladen werden."), !0), $(E, "error"));
    }), () => k.abort();
  });
  const F = /* @__PURE__ */ Er(() => v(l) ? Cl(v(l).state) : null), x = /* @__PURE__ */ Er(() => (v(l)?.env ?? []).map(xo)), D = (w, C) => !w || w <= 0 ? "unbegrenzt" : C(w);
  var S = {
    get apiBase() {
      return r();
    },
    set apiBase(w) {
      r(w), Qt();
    },
    get id() {
      return n();
    },
    set id(w) {
      n(w), Qt();
    },
    get onback() {
      return s();
    },
    set onback(w) {
      s(w), Qt();
    }
  }, U = Go(), re = Ge(U), H = m(re), M = d(H, 2);
  h(re);
  var he = d(re, 2);
  {
    var le = (w) => {
      var C = an();
      g(w, C);
    }, ae = (w) => {
      var C = ys(), N = m(C), k = y(N, !0), B = d(N, 2);
      h(C), ee(() => b(k, v(i))), _t("click", B, () => It(f)), g(w, C);
    };
    Q(he, (w) => {
      v(a) === "loading" && !v(l) ? w(le) : v(a) === "error" && w(ae, 1);
    });
  }
  var Le = d(he, 2);
  {
    var ce = (w) => {
      var C = Po(), N = Ge(C), k = m(N), B = m(k), ue = d(B), Ee = y(ue, !0);
      h(k);
      var ge = d(k, 2), J = d(m(ge)), de = y(J, !0), me = d(J, 3), He = y(me, !0), _e = d(me, 3), fe = y(_e, !0), be = d(_e, 3), Se = y(be, !0), ut = d(be, 3), xt = y(ut, !0), X = d(ut, 3), ve = m(X);
      {
        var Tt = (A) => {
          var V = To();
          g(A, V);
        }, Hr = (A) => {
          var V = mn("Nein");
          g(A, V);
        };
        Q(ve, (A) => {
          v(l).privileged ? A(Tt) : A(Hr, -1);
        });
      }
      h(X), h(ge), h(N);
      var fr = d(N, 2);
      {
        var vr = (A) => {
          var V = No(), ke = d(m(V), 2);
          {
            var Ce = (oe) => {
              var De = Ro(), Ae = Ge(De), Be = m(Ae), st = m(Be), Ot = d(m(st)), Rt = y(Ot, !0);
              h(st);
              var Ct = d(st, 2), Kr = m(Ct);
              let Kn;
              h(Ct), h(Be);
              var jn = d(Be, 2), jr = m(jn), Gl = d(m(jr)), ql = y(Gl);
              h(jr);
              var Wr = d(jr, 2), Kl = m(Wr);
              let Wn;
              h(Wr), h(jn), h(Ae);
              var Zn = d(Ae, 2), Jn = d(m(Zn)), jl = y(Jn, !0), Xn = d(Jn, 3), Wl = y(Xn, !0), Zl = d(Xn, 3), Jl = y(Zl, !0);
              h(Zn), ft(2), ee(
                (Xl, Ql, ea, ta, ra, na, sa, la, aa) => {
                  b(Rt, Xl), xn(Ct, "aria-label", Ql), Kn = ms(Kr, "", Kn, { width: ea }), b(ql, `${ta ?? ""}${ra ?? ""}`), xn(Wr, "aria-label", na), Wn = ms(Kl, "", Wn, { width: sa }), b(jl, la), b(Wl, aa), b(Jl, v(o).pids);
                },
                [
                  () => ln(v(o).cpuPercent),
                  () => "Prozessor " + ln(v(o).cpuPercent),
                  () => ws(v(o).cpuPercent) + "%",
                  () => Dt(v(o).memoryBytes),
                  () => v(o).memoryLimitBytes > 0 ? " von " + Dt(v(o).memoryLimitBytes) : "",
                  () => "Arbeitsspeicher " + ln(v(o).memoryPercent),
                  () => ws(v(o).memoryPercent) + "%",
                  () => Dt(v(o).networkRxBytes),
                  () => Dt(v(o).networkTxBytes)
                ]
              ), g(oe, De);
            }, Ne = (oe) => {
              var De = Co(), Ae = y(De, !0);
              ee(() => b(Ae, v(u))), g(oe, De);
            }, ye = (oe) => {
              var De = an();
              g(oe, De);
            };
            Q(ke, (oe) => {
              v(o) ? oe(Ce) : v(u) ? oe(Ne, 1) : oe(ye, -1);
            });
          }
          h(V), g(A, V);
        };
        Q(fr, (A) => {
          v(l).state === "running" && A(vr);
        });
      }
      var Ut = d(fr, 2), Al = d(m(Ut), 2);
      {
        var Fl = (A) => {
          var V = Do();
          g(A, V);
        }, Sl = (A) => {
          var V = xs();
          ze(V, 21, () => v(l).ports ?? [], ht, (ke, Ce) => {
            var Ne = Ao(), ye = y(Ne, !0);
            ee((oe) => b(ye, oe), [() => Nl(v(Ce))]), g(ke, Ne);
          }), h(V), g(A, V);
        };
        Q(Al, (A) => {
          (v(l).ports ?? []).length === 0 ? A(Fl) : A(Sl, -1);
        });
      }
      h(Ut);
      var Ur = d(Ut, 2), kl = d(m(Ur), 2);
      {
        var zl = (A) => {
          var V = Fo();
          g(A, V);
        }, Ol = (A) => {
          var V = xs();
          ze(V, 21, () => v(l).networks ?? [], ht, (ke, Ce) => {
            var Ne = ko(), ye = m(Ne, !0), oe = d(ye);
            {
              var De = (Ae) => {
                var Be = So(), st = y(Be);
                ee(() => b(st, `(${v(Ce).ip ?? ""})`)), g(Ae, Be);
              };
              Q(oe, (Ae) => {
                v(Ce).ip && Ae(De);
              });
            }
            h(Ne), ee(() => b(ye, v(Ce).name)), g(ke, Ne);
          }), h(V), g(A, V);
        };
        Q(kl, (A) => {
          (v(l).networks ?? []).length === 0 ? A(zl) : A(Ol, -1);
        });
      }
      h(Ur);
      var Gr = d(Ur, 2), $l = d(m(Gr), 2);
      {
        var Il = (A) => {
          var V = zo();
          g(A, V);
        }, Ll = (A) => {
          var V = $o(), ke = m(V), Ce = d(m(ke));
          ze(Ce, 21, () => v(l).mounts ?? [], ht, (Ne, ye) => {
            var oe = Oo(), De = m(oe), Ae = y(De, !0), Be = d(De), st = y(Be, !0), Ot = d(Be), Rt = y(Ot, !0), Ct = d(Ot), Kr = y(Ct, !0);
            h(oe), ee(() => {
              b(Ae, v(ye).type), b(st, v(ye).name || v(ye).source), b(Rt, v(ye).destination), b(Kr, v(ye).rw ? "Lesen und Schreiben" : "Nur lesen");
            }), g(Ne, oe);
          }), h(Ce), h(ke), h(V), g(A, V);
        };
        Q($l, (A) => {
          (v(l).mounts ?? []).length === 0 ? A(Il) : A(Ll, -1);
        });
      }
      h(Gr);
      var qr = d(Gr, 2), Hn = d(m(qr), 2), Un = d(m(Hn)), Yl = y(Un, !0), Gn = d(Un, 3), Bl = y(Gn, !0), Pl = d(Gn, 3), Ml = y(Pl, !0);
      h(Hn), h(qr);
      var qn = d(qr, 2), Vl = d(m(qn), 2);
      {
        var Hl = (A) => {
          var V = Io();
          g(A, V);
        }, Ul = (A) => {
          var V = Bo(), ke = Ge(V);
          ze(ke, 21, () => v(x), ht, (Ce, Ne) => {
            var ye = Yo(), oe = Ge(ye), De = y(oe, !0), Ae = d(oe, 2), Be = m(Ae, !0), st = d(Be);
            {
              var Ot = (Rt) => {
                var Ct = Lo();
                g(Rt, Ct);
              };
              Q(st, (Rt) => {
                v(Ne).secret && Rt(Ot);
              });
            }
            h(Ae), ee(() => {
              b(De, v(Ne).name), b(Be, v(Ne).value);
            }), g(Ce, ye);
          }), h(ke), ft(2), g(A, V);
        };
        Q(Vl, (A) => {
          v(x).length === 0 ? A(Hl) : A(Ul, -1);
        });
      }
      h(qn), ee(
        (A, V, ke, Ce) => {
          b(B, `${v(l).name ?? ""} `), yn(ue, 1, `badge ${v(F).tone ?? ""}`, "svelte-oz3sn8"), b(Ee, v(F).label), b(de, v(l).image), b(He, v(l).id), b(fe, A), b(Se, v(l).restartPolicy || "keine"), b(xt, v(l).networkMode || "–"), b(Yl, V), b(Bl, ke), b(Ml, Ce);
        },
        [
          () => Tn(v(l).created),
          () => D(v(l).limits?.memoryBytes, Dt),
          () => D(v(l).limits?.cpus, (A) => String(A).replace(".", ",")),
          () => D(v(l).limits?.pidsLimit, String)
        ]
      ), g(w, C);
    };
    Q(Le, (w) => {
      v(l) && v(F) && w(ce);
    });
  }
  var Ye = d(Le, 2), pe = m(Ye), nt = d(m(pe), 2), je = d(m(nt)), Y = m(je);
  Y.value = Y.__value = 100;
  var z = d(Y);
  z.value = z.__value = 200;
  var W = d(z);
  W.value = W.__value = 500;
  var ie = d(W);
  ie.value = ie.__value = 1e3, h(je), ao(je), h(nt), h(pe);
  var we = d(pe, 2);
  {
    var q = (w) => {
      var C = an();
      g(w, C);
    }, Z = (w) => {
      var C = ys(), N = m(C), k = y(N, !0), B = d(N, 2);
      h(C), ee(() => b(k, v(R))), _t("click", B, () => It(O)), g(w, C);
    }, Re = (w) => {
      var C = Uo(), N = Ge(C);
      {
        var k = (J) => {
          var de = Mo();
          g(J, de);
        };
        Q(N, (J) => {
          v(p).truncated && J(k);
        });
      }
      var B = d(N, 2);
      {
        var ue = (J) => {
          var de = Vo();
          g(J, de);
        }, Ee = /* @__PURE__ */ Er(() => v(p).text.trim() === ""), ge = (J) => {
          var de = Ho(), me = y(de, !0);
          ee(() => b(me, v(p).text)), g(J, de);
        };
        Q(B, (J) => {
          v(Ee) ? J(ue) : J(ge, -1);
        });
      }
      g(w, C);
    };
    Q(we, (w) => {
      v(E) === "loading" && !v(p) ? w(q) : v(E) === "error" ? w(Z, 1) : v(p) && w(Re, 2);
    });
  }
  return h(Ye), _t("click", H, function(...w) {
    s()?.apply(this, w);
  }), _t("click", M, () => {
    It(f), It(O);
  }), io(je, () => v(c), (w) => $(c, w)), g(e, U), Fn(S);
}
El(["click"]);
Tl(Dl, { apiBase: {}, id: {}, onback: {} }, [], [], { mode: "open" });
var Ko = /* @__PURE__ */ T('<p class="muted svelte-5cr0y6">Keine Container vorhanden.</p>'), on = /* @__PURE__ */ T("<div> </div>"), jo = /* @__PURE__ */ T('<tr><td class="svelte-5cr0y6"><button class="link svelte-5cr0y6" type="button"> </button></td><td class="mono svelte-5cr0y6"> </td><td class="svelte-5cr0y6"><span> </span></td><td class="svelte-5cr0y6"> </td><td class="mono svelte-5cr0y6"></td></tr>'), Wo = /* @__PURE__ */ T('<div class="table-wrap svelte-5cr0y6"><table class="svelte-5cr0y6"><thead><tr><th class="svelte-5cr0y6">Name</th><th class="svelte-5cr0y6">Image</th><th class="svelte-5cr0y6">Zustand</th><th class="svelte-5cr0y6">Status</th><th class="svelte-5cr0y6">Ports</th></tr></thead><tbody></tbody></table></div>'), Zo = /* @__PURE__ */ T('<button type="button"> </button>'), Jo = /* @__PURE__ */ T('<p class="muted svelte-5cr0y6" role="status">Lädt …</p>'), Xo = /* @__PURE__ */ T('<div class="alert svelte-5cr0y6" role="alert"><p class="svelte-5cr0y6"> </p> <button class="btn svelte-5cr0y6" type="button">Erneut versuchen</button></div>'), Qo = /* @__PURE__ */ T('<section class="cards svelte-5cr0y6" aria-label="Zusammenfassung"><div class="card svelte-5cr0y6"><span class="num svelte-5cr0y6"> </span><span>laufen</span></div> <div class="card svelte-5cr0y6"><span class="num svelte-5cr0y6"> </span><span>pausiert</span></div> <div class="card svelte-5cr0y6"><span class="num svelte-5cr0y6"> </span><span>beendet</span></div> <div class="card svelte-5cr0y6"><span class="num svelte-5cr0y6"> </span><span>Images</span></div></section> <section class="panel svelte-5cr0y6"><h3 class="svelte-5cr0y6">Docker auf diesem Server</h3> <dl class="kv svelte-5cr0y6"><dt class="svelte-5cr0y6">Name</dt><dd class="svelte-5cr0y6"> </dd> <dt class="svelte-5cr0y6">Version</dt><dd class="svelte-5cr0y6"> </dd> <dt class="svelte-5cr0y6">Speichertreiber</dt><dd class="svelte-5cr0y6"> </dd> <dt class="svelte-5cr0y6">Datenverzeichnis</dt><dd class="mono svelte-5cr0y6"> </dd> <dt class="svelte-5cr0y6">Container gesamt</dt><dd class="svelte-5cr0y6"> </dd></dl></section> <section class="panel svelte-5cr0y6"><h3 class="svelte-5cr0y6">Container</h3> <!></section>', 1), hr = /* @__PURE__ */ T('<section class="panel svelte-5cr0y6"><!></section>'), eu = /* @__PURE__ */ T('<p class="muted svelte-5cr0y6">Keine Images vorhanden.</p>'), tu = /* @__PURE__ */ T('<span class="muted svelte-5cr0y6">ohne Bezeichnung</span>'), ru = /* @__PURE__ */ T('<span class="badge ok svelte-5cr0y6">In Benutzung</span>'), nu = /* @__PURE__ */ T('<span class="badge muted svelte-5cr0y6">Ungenutzt</span>'), su = /* @__PURE__ */ T('<tr><td class="svelte-5cr0y6"><!><div class="mono muted svelte-5cr0y6"> </div></td><td class="svelte-5cr0y6"> </td><td class="svelte-5cr0y6"> </td><td class="svelte-5cr0y6"><!></td></tr>'), lu = /* @__PURE__ */ T('<div class="table-wrap svelte-5cr0y6"><table class="svelte-5cr0y6"><thead><tr><th class="svelte-5cr0y6">Bezeichnung</th><th class="svelte-5cr0y6">Größe</th><th class="svelte-5cr0y6">Erstellt</th><th class="svelte-5cr0y6">Verwendung</th></tr></thead><tbody></tbody></table></div>'), au = /* @__PURE__ */ T('<p class="muted svelte-5cr0y6">Keine Netzwerke vorhanden.</p>'), iu = /* @__PURE__ */ T('<span class="muted svelte-5cr0y6"> </span>'), ou = /* @__PURE__ */ T("<div> <!></div>"), uu = /* @__PURE__ */ T('<span class="muted svelte-5cr0y6">keine</span>'), fu = /* @__PURE__ */ T('<tr><td class="svelte-5cr0y6"> <div class="mono muted svelte-5cr0y6"> </div></td><td class="svelte-5cr0y6"> </td><td class="mono svelte-5cr0y6"></td><td class="svelte-5cr0y6"></td></tr>'), vu = /* @__PURE__ */ T('<div class="table-wrap svelte-5cr0y6"><table class="svelte-5cr0y6"><thead><tr><th class="svelte-5cr0y6">Name</th><th class="svelte-5cr0y6">Treiber</th><th class="svelte-5cr0y6">Adressbereich</th><th class="svelte-5cr0y6">Container</th></tr></thead><tbody></tbody></table></div>'), cu = /* @__PURE__ */ T('<p class="muted svelte-5cr0y6">Keine Volumes vorhanden.</p>'), du = /* @__PURE__ */ T('<tr><td class="mono svelte-5cr0y6"> </td><td class="svelte-5cr0y6"> </td><td class="mono svelte-5cr0y6"> </td><td class="svelte-5cr0y6"> </td><td class="svelte-5cr0y6"> </td></tr>'), _u = /* @__PURE__ */ T('<div class="table-wrap svelte-5cr0y6"><table class="svelte-5cr0y6"><thead><tr><th class="svelte-5cr0y6">Name</th><th class="svelte-5cr0y6">Treiber</th><th class="svelte-5cr0y6">Pfad auf dem Server</th><th class="svelte-5cr0y6">Größe</th><th class="svelte-5cr0y6">Erstellt</th></tr></thead><tbody></tbody></table></div>'), hu = /* @__PURE__ */ T('<div class="bar svelte-5cr0y6"><div class="tabs svelte-5cr0y6" role="group" aria-label="Bereiche von Docker"></div> <button class="btn svelte-5cr0y6" type="button">Aktualisieren</button></div> <!>', 1);
const pu = {
  hash: "svelte-5cr0y6",
  code: ":host {display:block;}.bar.svelte-5cr0y6 {display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;}.tabs.svelte-5cr0y6 {display:flex;gap:6px;flex-wrap:wrap;}.tab.svelte-5cr0y6 {min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid transparent;background:transparent;color:var(--nx-muted, #697584);font:inherit;cursor:pointer;}.tab.svelte-5cr0y6:hover {color:var(--nx-ink, #18222e);}.tab.active.svelte-5cr0y6 {background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);font-weight:600;}.panel.svelte-5cr0y6 {background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px;}h3.svelte-5cr0y6 {margin:0 0 10px;font-size:1.05rem;}.cards.svelte-5cr0y6 {display:grid;grid-template-columns:repeat(auto-fit, minmax(140px, 1fr));gap:12px;margin-bottom:14px;}.card.svelte-5cr0y6 {background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);display:flex;flex-direction:column;gap:2px;color:var(--nx-muted, #697584);}.num.svelte-5cr0y6 {font-size:1.8rem;font-weight:700;color:var(--nx-ink, #18222e);}.kv.svelte-5cr0y6 {display:grid;grid-template-columns:minmax(120px, max-content) 1fr;gap:6px 18px;margin:0;}.kv.svelte-5cr0y6 dt:where(.svelte-5cr0y6) {color:var(--nx-muted, #697584);}.kv.svelte-5cr0y6 dd:where(.svelte-5cr0y6) {margin:0;overflow-wrap:anywhere;}.mono.svelte-5cr0y6 {font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:0.9em;}.muted.svelte-5cr0y6 {color:var(--nx-muted, #697584);}.badge.svelte-5cr0y6 {display:inline-block;padding:2px 10px;border-radius:99px;font-size:0.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e);}.badge.ok.svelte-5cr0y6 {background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);}.badge.warn.svelte-5cr0y6 {background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117);}.badge.bad.svelte-5cr0y6 {background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);}.table-wrap.svelte-5cr0y6 {overflow-x:auto;}table.svelte-5cr0y6 {width:100%;border-collapse:collapse;}th.svelte-5cr0y6, td.svelte-5cr0y6 {text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top;}th.svelte-5cr0y6 {color:var(--nx-muted, #697584);font-weight:600;font-size:0.85rem;}.link.svelte-5cr0y6 {background:none;border:0;padding:0;min-height:28px;font:inherit;font-weight:600;color:var(--nx-accent, #286854);cursor:pointer;text-align:left;}.link.svelte-5cr0y6:hover {text-decoration:underline;}.alert.svelte-5cr0y6 {background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px;}.alert.svelte-5cr0y6 p:where(.svelte-5cr0y6) {margin:0 0 8px;}.btn.svelte-5cr0y6 {min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer;}.btn.svelte-5cr0y6:hover {border-color:var(--nx-accent, #286854);}.btn.svelte-5cr0y6:focus-visible, .tab.svelte-5cr0y6:focus-visible, .link.svelte-5cr0y6:focus-visible {outline:2px solid var(--nx-accent, #286854);outline-offset:2px;}"
};
function Eu(e, t) {
  An(t, !0), wl(e, pu);
  const r = (U) => {
    var re = nn(), H = Ge(re);
    {
      var M = (le) => {
        var ae = Ko();
        g(le, ae);
      }, he = (le) => {
        var ae = Wo(), Le = m(ae), ce = d(m(Le));
        ze(ce, 21, () => v(c), (Ye) => Ye.idFull || Ye.id, (Ye, pe) => {
          const nt = /* @__PURE__ */ Er(() => Cl(v(pe).state));
          var je = jo(), Y = m(je), z = m(Y), W = y(z, !0);
          h(Y);
          var ie = d(Y), we = y(ie, !0), q = d(ie), Z = m(q), Re = y(Z, !0);
          h(q);
          var w = d(q), C = y(w, !0), N = d(w);
          ze(
            N,
            21,
            () => v(pe).ports ?? [],
            ht,
            (k, B) => {
              var ue = on(), Ee = y(ue, !0);
              ee((ge) => b(Ee, ge), [() => Nl(v(B))]), g(k, ue);
            },
            (k) => {
              ft();
              var B = mn("–");
              g(k, B);
            }
          ), h(N), h(je), ee(() => {
            b(W, v(pe).name), b(we, v(pe).image), yn(Z, 1, `badge ${v(nt).tone ?? ""}`, "svelte-5cr0y6"), b(Re, v(nt).label), b(C, v(pe).status);
          }), _t("click", z, () => O(v(pe))), g(Ye, je);
        }), h(ce), h(Le), h(ae), g(le, ae);
      };
      Q(H, (le) => {
        v(c).length === 0 ? le(M) : le(he, -1);
      });
    }
    g(U, re);
  };
  let n = mr(t, "apiBase", 7, "/api/v1/plugins/docker");
  const s = [
    { id: "overview", label: "Übersicht" },
    { id: "containers", label: "Container" },
    { id: "images", label: "Images" },
    { id: "networks", label: "Netzwerke" },
    { id: "volumes", label: "Volumes" }
  ];
  let l = /* @__PURE__ */ K("overview"), a = /* @__PURE__ */ K(null), i = /* @__PURE__ */ K("loading"), f = /* @__PURE__ */ K(""), o = /* @__PURE__ */ K(0), u = /* @__PURE__ */ K(null), c = /* @__PURE__ */ K(We([])), p = /* @__PURE__ */ K(We([])), E = /* @__PURE__ */ K(We([])), R = /* @__PURE__ */ K(We([]));
  gr(() => {
    const U = v(l), re = n();
    v(o);
    const H = new AbortController();
    return $(i, "loading"), $(f, ""), (async () => {
      try {
        if (U === "overview") {
          const [M, he] = await Promise.all([
            at(re, "/info", H.signal),
            at(re, "/containers", H.signal)
          ]);
          $(u, M, !0), $(c, he ?? [], !0);
        } else U === "containers" ? $(c, await at(re, "/containers", H.signal) ?? [], !0) : U === "images" ? $(p, await at(re, "/images", H.signal) ?? [], !0) : U === "networks" ? $(E, await at(re, "/networks", H.signal) ?? [], !0) : $(R, await at(re, "/volumes", H.signal) ?? [], !0);
        $(i, "ready");
      } catch (M) {
        if (H.signal.aborted) return;
        $(f, M instanceof er ? M.message : "Die Daten konnten nicht geladen werden.", !0), $(i, "error");
      }
    })(), () => H.abort();
  });
  function O(U) {
    $(a, U.idFull || U.id, !0);
  }
  var _ = {
    get apiBase() {
      return n();
    },
    set apiBase(U = "/api/v1/plugins/docker") {
      n(U), Qt();
    }
  }, F = nn(), x = Ge(F);
  {
    var D = (U) => {
      Dl(U, {
        get apiBase() {
          return n();
        },
        get id() {
          return v(a);
        },
        onback: () => $(a, null)
      });
    }, S = (U) => {
      var re = hu(), H = Ge(re), M = m(H);
      ze(M, 21, () => s, (Y) => Y.id, (Y, z) => {
        var W = Zo();
        let ie;
        var we = y(W, !0);
        ee(() => {
          ie = yn(W, 1, "tab svelte-5cr0y6", null, ie, { active: v(l) === v(z).id }), xn(W, "aria-pressed", v(l) === v(z).id), b(we, v(z).label);
        }), _t("click", W, () => $(l, v(z).id, !0)), g(Y, W);
      }), h(M);
      var he = d(M, 2);
      h(H);
      var le = d(H, 2);
      {
        var ae = (Y) => {
          var z = Jo();
          g(Y, z);
        }, Le = (Y) => {
          var z = Xo(), W = m(z), ie = y(W, !0), we = d(W, 2);
          h(z), ee(() => b(ie, v(f))), _t("click", we, () => It(o)), g(Y, z);
        }, ce = (Y) => {
          var z = Qo(), W = Ge(z), ie = m(W), we = m(ie), q = y(we, !0);
          ft(), h(ie);
          var Z = d(ie, 2), Re = m(Z), w = y(Re, !0);
          ft(), h(Z);
          var C = d(Z, 2), N = m(C), k = y(N, !0);
          ft(), h(C);
          var B = d(C, 2), ue = m(B), Ee = y(ue, !0);
          ft(), h(B), h(W);
          var ge = d(W, 2), J = d(m(ge), 2), de = d(m(J)), me = y(de, !0), He = d(de, 3), _e = y(He, !0), fe = d(He, 3), be = y(fe, !0), Se = d(fe, 3), ut = y(Se, !0), xt = d(Se, 3), X = y(xt, !0);
          h(J), h(ge);
          var ve = d(ge, 2), Tt = d(m(ve), 2);
          r(Tt), h(ve), ee(() => {
            b(q, v(u).containers.running), b(w, v(u).containers.paused), b(k, v(u).containers.stopped), b(Ee, v(u).images), b(me, v(u).name), b(_e, v(u).version), b(be, v(u).storageDriver), b(ut, v(u).rootDir), b(X, v(u).containers.total);
          }), g(Y, z);
        }, Ye = (Y) => {
          var z = hr(), W = m(z);
          r(W), h(z), g(Y, z);
        }, pe = (Y) => {
          var z = hr(), W = m(z);
          {
            var ie = (q) => {
              var Z = eu();
              g(q, Z);
            }, we = (q) => {
              var Z = lu(), Re = m(Z), w = d(m(Re));
              ze(w, 21, () => v(p), (C) => C.idFull || C.id, (C, N) => {
                var k = su(), B = m(k), ue = m(B);
                {
                  var Ee = (X) => {
                    var ve = nn(), Tt = Ge(ve);
                    ze(Tt, 17, () => v(N).tags ?? [], ht, (Hr, fr) => {
                      var vr = on(), Ut = y(vr, !0);
                      ee(() => b(Ut, v(fr))), g(Hr, vr);
                    }), g(X, ve);
                  }, ge = (X) => {
                    var ve = tu();
                    g(X, ve);
                  };
                  Q(ue, (X) => {
                    (v(N).tags ?? []).length > 0 ? X(Ee) : X(ge, -1);
                  });
                }
                var J = d(ue), de = y(J, !0);
                h(B);
                var me = d(B), He = y(me, !0), _e = d(me), fe = y(_e, !0), be = d(_e), Se = m(be);
                {
                  var ut = (X) => {
                    var ve = ru();
                    g(X, ve);
                  }, xt = (X) => {
                    var ve = nu();
                    g(X, ve);
                  };
                  Q(Se, (X) => {
                    v(N).inUse ? X(ut) : X(xt, -1);
                  });
                }
                h(be), h(k), ee(
                  (X, ve) => {
                    b(de, v(N).id), b(He, X), b(fe, ve);
                  },
                  [
                    () => Dt(v(N).sizeBytes),
                    () => Tn(v(N).created)
                  ]
                ), g(C, k);
              }), h(w), h(Re), h(Z), g(q, Z);
            };
            Q(W, (q) => {
              v(p).length === 0 ? q(ie) : q(we, -1);
            });
          }
          h(z), g(Y, z);
        }, nt = (Y) => {
          var z = hr(), W = m(z);
          {
            var ie = (q) => {
              var Z = au();
              g(q, Z);
            }, we = (q) => {
              var Z = vu(), Re = m(Z), w = d(m(Re));
              ze(w, 21, () => v(E), (C) => C.idFull || C.id, (C, N) => {
                var k = fu(), B = m(k), ue = m(B, !0), Ee = d(ue), ge = y(Ee, !0);
                h(B);
                var J = d(B), de = y(J, !0), me = d(J);
                ze(
                  me,
                  21,
                  () => v(N).subnets ?? [],
                  ht,
                  (_e, fe) => {
                    var be = ou(), Se = m(be, !0), ut = d(Se);
                    {
                      var xt = (X) => {
                        var ve = iu(), Tt = y(ve);
                        ee(() => b(Tt, `(Gateway ${v(fe).gateway ?? ""})`)), g(X, ve);
                      };
                      Q(ut, (X) => {
                        v(fe).gateway && X(xt);
                      });
                    }
                    h(be), ee(() => b(Se, v(fe).subnet)), g(_e, be);
                  },
                  (_e) => {
                    ft();
                    var fe = mn("–");
                    g(_e, fe);
                  }
                ), h(me);
                var He = d(me);
                ze(
                  He,
                  21,
                  () => v(N).containers ?? [],
                  ht,
                  (_e, fe) => {
                    var be = on(), Se = y(be, !0);
                    ee(() => b(Se, v(fe).name)), g(_e, be);
                  },
                  (_e) => {
                    var fe = uu();
                    g(_e, fe);
                  }
                ), h(He), h(k), ee(() => {
                  b(ue, v(N).name), b(ge, v(N).id), b(de, v(N).driver);
                }), g(C, k);
              }), h(w), h(Re), h(Z), g(q, Z);
            };
            Q(W, (q) => {
              v(E).length === 0 ? q(ie) : q(we, -1);
            });
          }
          h(z), g(Y, z);
        }, je = (Y) => {
          var z = hr(), W = m(z);
          {
            var ie = (q) => {
              var Z = cu();
              g(q, Z);
            }, we = (q) => {
              var Z = _u(), Re = m(Z), w = d(m(Re));
              ze(w, 21, () => v(R), (C) => C.name, (C, N) => {
                var k = du(), B = m(k), ue = y(B, !0), Ee = d(B), ge = y(Ee, !0), J = d(Ee), de = y(J, !0), me = d(J), He = y(me, !0), _e = d(me), fe = y(_e, !0);
                h(k), ee(
                  (be, Se) => {
                    b(ue, v(N).name), b(ge, v(N).driver), b(de, v(N).mountpoint), b(He, be), b(fe, Se);
                  },
                  [
                    () => v(N).sizeBytes == null ? "nicht ermittelt" : Dt(v(N).sizeBytes),
                    () => Tn(v(N).created)
                  ]
                ), g(C, k);
              }), h(w), h(Re), h(Z), g(q, Z);
            };
            Q(W, (q) => {
              v(R).length === 0 ? q(ie) : q(we, -1);
            });
          }
          h(z), g(Y, z);
        };
        Q(le, (Y) => {
          v(i) === "loading" ? Y(ae) : v(i) === "error" ? Y(Le, 1) : v(l) === "overview" && v(u) ? Y(ce, 2) : v(l) === "containers" ? Y(Ye, 3) : v(l) === "images" ? Y(pe, 4) : v(l) === "networks" ? Y(nt, 5) : v(l) === "volumes" && Y(je, 6);
        });
      }
      _t("click", he, () => It(o)), g(U, re);
    };
    Q(x, (U) => {
      v(a) ? U(D) : U(S, -1);
    });
  }
  return g(e, F), Fn(_);
}
El(["click"]);
customElements.define("nexos-plugin-docker", Tl(Eu, { apiBase: {} }, [], [], { mode: "open" }));
