const Ar = /* @__PURE__ */ Symbol("$state"), di = /* @__PURE__ */ Symbol("component"), Ns = /* @__PURE__ */ Symbol("legacy props"), vi = /* @__PURE__ */ Symbol("attributes"), ta = /* @__PURE__ */ Symbol("class"), ra = /* @__PURE__ */ Symbol("style"), na = /* @__PURE__ */ Symbol("text"), Gr = /* @__PURE__ */ Symbol("form reset");
const Ds = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), nn = 3, an = 8, As = 1, Ss = 2, ci = 4, Fs = 8, Os = 16, _i = 1, hi = "[", pi = "[!", aa = "[?", ha = "]", ur = {}, et = /* @__PURE__ */ Symbol("uninitialized"), Is = "http://www.w3.org/1999/xhtml", gi = !1;
function $s() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function Rn(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function Ms() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Ps() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let K = !1;
function Lt(e) {
  K = e;
}
let Z;
function mt(e) {
  if (e === null)
    throw Rn(), ur;
  return Z = e;
}
function Cn() {
  return mt(/* @__PURE__ */ Ht(Z));
}
function h(e) {
  if (K) {
    if (/* @__PURE__ */ Ht(Z) !== null)
      throw Rn(), ur;
    Z = e;
  }
}
function Nt(e = 1) {
  if (K) {
    for (var t = e, r = Z; t--; )
      r = /** @type {TemplateNode} */
      /* @__PURE__ */ Ht(r);
    Z = r;
  }
}
function ia(e = !0) {
  for (var t = 0, r = Z; ; ) {
    if (Gt(r) === an) {
      var n = br(r) ?? "";
      if (n === ha) {
        if (t === 0) return r;
        t -= 1;
      } else (n === hi || n === pi || // "[?" followed by the serialized error, for failed boundaries
      n.startsWith(aa) || // "[1", "[2", etc. for if blocks
      n[0] === "[" && !isNaN(Number(n.slice(1)))) && (t += 1);
    }
    var a = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ Ht(r)
    );
    e && Ia(r), r = a;
  }
}
function pa(e) {
  if (!e || Gt(e) !== an)
    throw Rn(), ur;
  return br(e) ?? "";
}
var kn = Array.isArray, Ls = Array.prototype.indexOf, Mr = Array.prototype.includes, Nn = Array.from, hn = Object.keys, Zr = Object.defineProperty, ar = Object.getOwnPropertyDescriptor, Bs = Object.getOwnPropertyDescriptors, Vs = Object.prototype, Ys = Array.prototype, Ei = Object.getPrototypeOf, $a = Object.isExtensible;
const sa = () => {
};
function zs(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Us() {
  var e, t, r = new Promise((n, a) => {
    e = n, t = a;
  });
  return { promise: r, resolve: e, reject: t };
}
function Hs(e) {
  var t = se;
  if (t === null)
    return e;
  if ((t.f & 32768) === 0 && (t.f & 4) === 0)
    throw e;
  Dn(e, t);
}
function Dn(e, t) {
  if (e === ur)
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
function Gs(e, t, r) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function qs(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Ks() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Ws(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function js() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Zs() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function mi() {
  throw new Error("https://svelte.dev/e/invalid_bundler_config");
}
function Js() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Xs() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Qs() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function el() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let ga = !1, tl = !1, Ea = !1, dt = null;
function pn(e) {
  dt = e;
}
function ma(e, t = !1, r) {
  dt = {
    p: dt,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      se
    ),
    l: null
  };
}
function ba(e) {
  var t = (
    /** @type {ComponentContext} */
    dt
  ), r = t.e;
  if (r !== null) {
    t.e = null;
    for (var n of r)
      Ni(n);
  }
  return e !== void 0 && (t.x = e), t.i = !0, dt = t.p, wa(e);
}
function wa(e = {}) {
  return Zr(e, di, { value: !0 }), e;
}
function bi() {
  return !0;
}
let _r = [];
function wi() {
  var e = _r;
  _r = [], zs(e);
}
function An(e) {
  if (_r.length === 0 && !Kr) {
    var t = _r;
    queueMicrotask(() => {
      t === _r && wi();
    });
  }
  _r.push(e);
}
function rl() {
  for (; _r.length > 0; )
    wi();
}
function xi(e) {
  return e === this.v;
}
function nl(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Ti(e) {
  return !nl(e, this.v);
}
let yi = null;
function al(e, t, r, n) {
  var a = t.map(Sn);
  {
    n(a);
    return;
  }
}
function il(e) {
  for (; e.merged !== null; ) e = e.merged;
  return e;
}
const sl = -7169;
function ft(e, t) {
  e.f = e.f & sl | t;
}
function sn(e) {
  (e.f & 512) !== 0 || e.edges === null ? ft(e, 1024) : ft(e, 4096);
}
// @__NO_SIDE_EFFECTS__
function Sn(e) {
  var t = 2050;
  return se !== null && (se.f |= 524288), {
    ctx: dt,
    deps: null,
    dv: null,
    edges: null,
    effects: null,
    equals: xi,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      et
    ),
    wv: 0,
    parent: se,
    ac: null
  };
}
const Ma = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function Ge(e) {
  const t = /* @__PURE__ */ Sn(e);
  return Li(t), t;
}
// @__NO_SIDE_EFFECTS__
function ll(e) {
  const t = /* @__PURE__ */ Sn(e);
  return t.equals = Ti, t;
}
function ol(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var r = 0; r < t.length; r += 1)
      yt(
        /** @type {Effect} */
        t[r]
      );
  }
}
function Fn(e) {
  var t = se, r = e.parent;
  if (!Qt && r !== null && e.v !== et && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & 24576) !== 0)
    return $s(), sn(e), e.v;
  fr(r);
  try {
    return ol(e), zi(e);
  } finally {
    fr(t);
  }
}
function Jr(e) {
  var t = (
    /** @type {Derived} */
    e
  );
  if (Da(t)) {
    var r = je?.records, n = r?.get(t);
    n !== void 0 && Tn(n.deps, n.dv) ? (r.delete(t), Gi(t, n)) : Fn(t);
  }
}
function gn(e) {
  var t = (
    /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
    hr
  ), r = t.get(e);
  if (r !== void 0 || Tt !== null && (e.f & 512) === 0 && (r = Al(e), r !== void 0))
    return r;
  var n = Qr, a = (
    /** @type {Batch} */
    je
  ), s = (
    /** @type {Map<Value, BatchValue>} */
    _e.get(e)
  ), l = s ?? e, o = s === void 0 ? (e.f & 67108864) !== 0 : s.assigned, f = (
    /** @type {DerivedRecord | undefined} */
    a.get_record(e)
  );
  return o && !Na((f ?? e).deps, l.wv) ? r = l : f !== void 0 && Tn(f.deps, f.dv) ? r = f : s === void 0 && !o && e.dv !== null && Tn(e.deps, e.dv) ? r = e : (Fn(e), r = /** @type {DerivedRecord | undefined} */
  a.records?.get(e) ?? e), (e.f & 512) !== 0 ? t.set(e, r) : Tt !== null && Sl(e, r, n), r;
}
function ul(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & 134217728) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = sa), Aa(t), ya(t));
}
function Ri(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && en(t);
}
function En(e, t) {
  var r = {
    f: 0,
    v: e,
    reactions: null,
    equals: xi,
    rv: 0,
    wv: 0
  };
  return r;
}
// @__NO_SIDE_EFFECTS__
function H(e, t) {
  const r = En(e);
  return Li(r), r;
}
// @__NO_SIDE_EFFECTS__
function Ci(e, t = !1, r = !0) {
  const n = En(e);
  return t || (n.equals = Ti), n;
}
function qr(e) {
  ee !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!At || (ee.f & 131072) !== 0) && bi() && (ee.f & 4325394) !== 0 && (Vt === null || !Vt.has(e)) && Qs();
}
function k(e, t, r = !1) {
  return qr(e), nr(e, t, r);
}
function nr(e, t, r = !1) {
  let n = r ? Pt(t) : t;
  return mn(e, n, jr);
}
function fl(e, t) {
  return qr(e), mn(e, t, jr);
}
function mn(e, t, r = null) {
  var n = e.equals(t) && (e.f & 8388608) === 0, a = _e?.get(e);
  if (!n || a !== void 0 && (a.e || !e.equals.call(a, t))) {
    var s = Ft.ensure();
    (e.f & 67110914) === 2050 && Fn(
      /** @type {Derived} */
      e
    ), s.capture(e, t, n, !1, r), se !== null && (se.f & 1024) !== 0 && (se.f & 96) === 0 && (xt === null ? Nl([e]) : xt.push(e));
  } else Qt && ki(e);
  return t;
}
function Zt(e, t = 1) {
  var r = i(e), n = t === 1 ? r++ : r--;
  return fl(e, r), n;
}
function Pa(e) {
  nr(e, e.v + 1);
}
let lr = null, Nr = null, ce = null, un = null, Fe = null;
function la(e) {
  Fe = e;
}
function bn(e) {
  var t = Fe = {
    reverted_values: new Map(Fe?.reverted_values),
    derived_cache: /* @__PURE__ */ new Map(),
    parent: Fe
  };
  for (const [r, n] of e ?? []) t.reverted_values.set(r, n);
  return t;
}
function ki(e) {
  for (var t = Fe; t !== null; t = t.parent)
    t.reverted_values.delete(e), t.derived_cache.clear();
}
let _e = null, hr = null, je = null, oa = null;
var Bn = /* @__PURE__ */ new Set();
let Kr = !1, Wr = null, jr = null;
var La = 0, vr = null, Vn = 0;
let dl = 1, Yn = null, Ba = 0;
const ua = [], wn = [];
function vl(e) {
  for (let t = wn.length - 1; t >= 0; t--)
    e.wv >= wn[t] && ua[t].push(e);
}
class Ft {
  id = dl++;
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
  #a = [];
  /**
   * A deferred that resolves when the batch is committed, used with `settled()`
   * TODO replace with Promise.withResolvers once supported widely enough
   * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
   */
  #i = null;
  /**
   * Effects to (re-)validate when this batch is processed next, and their status (DIRTY or MAYBE_DIRTY):
   * those that were scheduled while it wasn't being processed (see {@link schedule}), and those whose run
   * was deferred because it has pending work (see `#defer_effects`)
   * @type {Map<Effect, number>}
   */
  #s = /* @__PURE__ */ new Map();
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
  #R = !1;
  #f = !1;
  constructor() {
    Nr === null ? lr = Nr = this : (Nr.next = this, this.prev = Nr), Nr = this;
  }
  #c() {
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
    for (const l of this.#n)
      if (!((l.f & 24576) !== 0 || (l.f & 6144) === 0)) {
        for (var n = l, a = !1; n.parent !== null; ) {
          n = n.parent;
          var s = n.f;
          if ((s & 96) !== 0) {
            if (n.wv === t) {
              a = !0;
              break;
            }
            n.wv = t;
          }
        }
        a || r.push(n);
      }
    return this.#n = [], r;
  }
  #v() {
    for (var t = this; t !== null; )
      t = t.#b();
  }
  /**
   * Processes this batch and returns the batch that needs to be processed next, if any
   * @returns {Batch | null}
   */
  #b() {
    if (ce = un = this, this.#a.length > 0) {
      for (const O of this.#a) {
        var t = this.#t.get(O) ?? 0;
        t <= 1 ? this.#t.delete(O) : this.#t.set(O, t - 1);
      }
      this.#a.length = 0;
    }
    if (Fe?.derived_cache.clear(), this.started = !0, Yn = this.id, this.#s.size > 0) {
      for (const [O, B] of this.#s) this.#m(O, B);
      this.#s.clear();
    }
    this.activate();
    for (var r = Wr = [], n = [], a = jr = [], s = Ba + 1; this.#n.length > 0; ) {
      La++ > 1e3 && (this.#_(), hl());
      var l = ++Ba, o = this.#h(l);
      ua.push(o), wn.push(l);
      try {
        for (let O = 0; O < o.length; O++) {
          var f = o[O];
          (f.f & 16384) === 0 && this.#g(f, r, n, l);
        }
      } catch (O) {
        const B = this.#c();
        if (B)
          this.#o(n), this.#o(r), this.#o(this.#n), this.#o(a);
        else {
          for (const Y of this.#n)
            ft(Y, 1024);
          for (const Y of a)
            ft(Y, 1024);
        }
        this.#n = [];
        for (const Y of o)
          fa(Y, 0);
        throw B || this.discard(), O;
      } finally {
        ua.pop(), wn.pop();
      }
      if (this.#n.length > 0) {
        for (const O of n) this.#n.push(O);
        for (const O of r) this.#n.push(O);
        n.length = 0, r.length = 0;
      }
    }
    if (ce = null, a.length > 0) {
      var u = Ft.ensure();
      for (const O of a)
        (O.f & 1024) === 0 && u.schedule(O, 4096);
    }
    if (Wr = null, jr = null, this.merge_requests.size > 0) {
      const O = Array.from(this.merge_requests, il).filter((B) => B !== this && B.linked && !B.is_fork).sort((B, Y) => B.id - Y.id);
      if (this.merge_requests.clear(), O.length > 0) {
        this.#o(n), this.#o(r);
        for (var d = this, _ = O.length; _--; ) {
          var w = O[_];
          w !== d && (w.#x(d), d = w);
        }
        return d;
      }
    }
    if (this.#c()) {
      this.#o(n), this.#o(r);
      for (const O of this.#l)
        fa(O, s);
      return a.length > 0 ? (
        /** @type {Batch} */
        /** @type {unknown} */
        ce
      ) : null;
    }
    const C = this.#w();
    if (C)
      return this.#o(n), this.#o(r), C.#x(this), C;
    this.#y(!0), this.#T(this.#e);
    var F = fn, z = Sr;
    try {
      fn = !0;
      var p = Va(n);
      Va(r, p);
    } finally {
      fn = F, Sr = z;
    }
    this.#i?.resolve();
    var U = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      ce
    );
    if (this.#t.size === 0 && (this.#n.length === 0 || U !== null) && this.#_(), U !== null && Fe !== null)
      for (const [O, B] of Fe.reverted_values)
        U.previous.get(O)?.wv !== B.wv && Fe.reverted_values.delete(O);
    return U;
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
  #g(t, r, n, a) {
    t.wv = a - 1;
    for (var s = t.first; s !== null; ) {
      var l = s.f, o = (l & 96) !== 0, f = o && s.wv < a, u = f || (l & 139264) !== 0 || this.#d(s);
      if (!u && s.fn !== null) {
        o ? (l & 64) !== 0 && (s.wv = a - 1) : (l & 4) !== 0 ? r.push(s) : Da(s) && en(s);
        var d = s.first;
        if (d !== null) {
          s = d;
          continue;
        }
      }
      for (; s !== null; ) {
        var _ = s.next;
        if (_ !== null) {
          s = _;
          break;
        }
        s = s.parent;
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
  #x(t) {
    for (const n of t.merge_requests) this.merge_requests.add(n);
    t.merge_requests.clear();
    for (const [n, a] of t.current) {
      if (!this.previous.has(n)) {
        const s = t.previous.get(n);
        s && this.previous.set(n, s);
      }
      this.current.set(n, a);
    }
    for (const [n, a] of t.async_deriveds) {
      const s = this.async_deriveds.get(n);
      s && s !== a && a.promise.then(s.resolve, s.reject), this.async_deriveds.set(n, a);
    }
    for (const [n, a] of t.records ?? [])
      (n.f & 16) === 0 && (this.records?.get(n), (this.records ??= /* @__PURE__ */ new Map()).set(n, a), t.records?.delete(n));
    if (t.async_deriveds.clear(), t.#t.size > 0) {
      for (const [n, a] of t.#t)
        this.#t.set(n, (this.#t.get(n) ?? 0) + a);
      t.#t.clear();
    }
    if (t.#a.length > 0) {
      for (const n of t.#a)
        this.#a.push(n);
      t.#a.length = 0;
    }
    if (t.#s.size > 0) {
      for (const [n, a] of t.#s)
        this.#E(n, a);
      t.#s.clear();
    }
    const r = () => t.discard();
    this.oncommit(r), this.ondiscard(r), t.merged = this, t.#_();
  }
  /**
   * Note that `effect` needs to be (re-)validated, without downgrading a DIRTY effect to MAYBE_DIRTY
   * @param {Effect} effect
   * @param {number} status DIRTY or MAYBE_DIRTY
   */
  #E(t, r) {
    (r === 2048 || this.#s.get(t) !== 2048) && this.#s.set(t, r);
  }
  /**
   * @param {Effect[]} effects
   */
  #o(t) {
    for (var r = 0; r < t.length; r += 1) {
      var n = t[r], a = n.f & 6144;
      a !== 0 && (this.#E(n, n.dv === null ? 4096 : a), ft(n, 1024));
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
  capture(t, r, n, a = !1, s = null) {
    var l = this.previous.get(t), o = gl(this, t);
    l === void 0 && (l = o?.previous.get(t), l === void 0 && (t.v !== et || (t.f & 4194306) === 0) && (l = {
      v: t.v,
      wv: t.wv,
      e: (t.f & 8388608) !== 0,
      assigned: (t.f & 67108864) !== 0
    }), l !== void 0 && this.previous.set(t, l)), Qt ? ki(t) : l !== void 0 && (Fe?.reverted_values.set(t, l), Fe?.derived_cache.clear());
    var f = {
      v: r,
      wv: n ? t.wv : ka(),
      e: a,
      // a write to a derived is an assignment
      assigned: (t.f & 2) !== 0,
      async: (t.f & 4194304) !== 0
    };
    this.current.set(t, f), fn && (Sr ??= /* @__PURE__ */ new Set()).add(t), _e?.set(t, f), n && Ca(), hr?.delete(
      /** @type {Derived} */
      t
    ), !this.is_fork && o !== null && o.previous.set(t, f), !this.is_fork && !n && o === null && El(t, f), n || (vr = null, Vn = 0, this.mark(t, 2048, s), vr = null);
  }
  deactivate() {
    ce = un = _e = hr = je = null;
  }
  flush() {
    var t = bn(this.previous);
    try {
      if (this.#v(), Bn.size > 0)
        for (const r of Bn)
          Bn.delete(r), r.linked && !r.#f && r.#v();
    } finally {
      La = 0, oa = null, Wr = null, jr = null, Fe = t.parent, this.deactivate();
    }
  }
  discard() {
    this.#T(this.#r);
    for (const t of this.async_deriveds.values())
      t.reject(Ma);
    this.#_(), this.#i?.resolve();
  }
  #k() {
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
      ir?.size ? ir : null
    );
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    (this.#r ??= /* @__PURE__ */ new Map()).set(
      t,
      ir?.size ? ir : null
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
  #T(t) {
    t === null || t.size === 0 || (Sa(() => {
      for (const [n, a] of t) {
        if (a === null) {
          n(this);
          continue;
        }
        var r = bn();
        for (const [s, l] of a)
          r.reverted_values.has(s) && r.reverted_values.set(s, l);
        try {
          n(this);
        } finally {
          Fe = r.parent;
        }
      }
    }), t.clear());
  }
  settled() {
    return (this.#i ??= Us()).promise;
  }
  static ensure() {
    if (ce === null) {
      const t = ce = new Ft();
      un === null && !Kr && An(() => {
        t.started || t.flush();
      });
    }
    return ce;
  }
  /**
   * Make this the current batch, and its view of the world the active one
   */
  activate() {
    ce = this, je = this, Yn !== this.id && (Yn = null);
    {
      _e = hr = null;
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
    var a = t.reactions;
    if (a !== null) {
      var s = a.length;
      if (Vn += s, Vn > 1e5 && vr === null && (vr = /* @__PURE__ */ new Set()), vr !== null) {
        if (vr.has(t)) return;
        vr.add(t);
      }
      for (var l = 0; l < s; l++) {
        var o = a[l], f = o.f, u = (f & 2048) === 0;
        if ((f & 2) !== 0) {
          u && ft(o, r);
          var d = (
            /** @type {Derived} */
            o
          );
          hr?.delete(d), this.mark(d, 4096, n);
        } else if (u) {
          var _ = (
            /** @type {Effect} */
            o
          );
          (f & 16) !== 0 && jt !== null && (ft(_, r), jt.add(_)), n !== null ? (ft(_, r), n.push(_)) : this.schedule(_, r);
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
    if (oa = t, un === this || !this.started && !this.is_fork && t === ee) {
      this.#m(t, r);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && je === null) {
      this.#m(t, r);
      return;
    }
    (t.f & 2097152) === 0 && (r = 4096), this.#E(t, r);
  }
  /**
   * @param {Effect} effect
   * @param {number} status
   */
  #m(t, r) {
    (t.f & 2048) === 0 && ft(t, r), this.#n.push(t);
  }
  /** @param {boolean} commit whether the effects' runs become global state */
  #y(t = !1) {
    var r = this.records;
    if (r !== null) {
      this.records = null;
      for (const [a, s] of r)
        if ((a.f & 16386) === 0) {
          var n = (a.f & 4194304) !== 0 && Ha(s) && !Ha(a);
          if (t && !n && (Gi(a, s), (a.f & 4194304) !== 0))
            for (let l = lr; l !== null; l = l.next)
              l !== this && !l.records?.has(a) && l.async_deriveds.get(
                /** @type {Effect} */
                a
              )?.reject(Ma);
          Ml(a);
        }
    }
  }
  /**
   * A batch that committed while work inside a pending boundary was in flight stays linked, so that the results
   * arrive in it. Its writes are the real world now, part of every other batch's view, so it comes first from now
   * on: This ensures logic about who sees what values in intersects/merge/etc work correctly.
   */
  #N() {
  }
  #_() {
    if (this.linked) {
      var t = this.prev, r = this.next;
      t === null ? lr = r : t.next = r, r === null ? Nr = t : r.prev = t, this.linked = !1, this.#y();
    }
  }
}
let cl = null;
function Bt(e) {
  return _l(e);
}
function _l(e) {
  var t = Kr, r = je !== ce ? je : null;
  Kr = !0;
  try {
    for (var n; ; ) {
      if (rl(), ce === null)
        return (
          /** @type {T} */
          n
        );
      ce.flush();
    }
  } finally {
    Kr = t, je = r;
  }
}
function hl() {
  try {
    js();
  } catch (e) {
    Dn(e, oa);
  }
}
var fn = !1, Sr = null;
let jt = null, ir = null;
function pl(e) {
  if ((e.f & 32772) !== 4) return !1;
  for (var t = e.b; t !== null; t = t.parent)
    if (t.is_pending)
      return t.defer_effect(e), !0;
  return !1;
}
function Va(e, t = null) {
  var r = e.length;
  if (r === 0) return t;
  for (var n = 0; n < r; ) {
    var a = e[n++];
    if ((a.f & 24576) === 0 && // don't run if already marked for destruction in the next batch
    // (this can happen if an effect writes a value which e.g. makes an if block falsy)
    !ce?.is_skipped(a) && !pl(a) && Da(a)) {
      jt = /* @__PURE__ */ new Set();
      var s = Xr;
      if (en(a), a.edges === null && a.first === null && a.nodes === null && a.teardown === null && a.ac === null && Ra(a), jt?.size > 0) {
        var l = Fe;
        t !== null && bn(t);
        var o = ir;
        ir = new Map(t);
        try {
          for (const u of jt) {
            if ((u.f & 24576) !== 0 || ce?.is_skipped(u)) continue;
            const d = [u];
            let _ = u.parent;
            for (; _ !== null; )
              jt.has(_) && (jt.delete(_), d.push(_)), _ = _.parent;
            for (let w = d.length - 1; w >= 0; w--) {
              const C = d[w];
              (C.f & 24576) !== 0 || ce?.is_skipped(C) || en(C);
            }
          }
        } finally {
          ir = o, jt?.clear(), Fe = l;
        }
      }
      if (Xr !== s && ce !== null && Sr !== null)
        for (const u of Sr) {
          var f = ce.current.get(u);
          f !== void 0 && f.wv > s && (t ??= /* @__PURE__ */ new Map()).set(u, f);
        }
    }
    Sr?.clear();
  }
  return jt = null, t;
}
function gl(e, t) {
  for (var r = e.next; r !== null && (r.is_fork || !r.current.has(t)); )
    r = r.next;
  return r;
}
function El(e, t) {
  Ca(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | 8388608 : e.f & -8388609, (e.f & 2) !== 0 && (e.f |= 67108864, sn(
    /** @type {Derived} */
    e
  ));
}
function fa(e, t) {
  if (!(t !== 0 && (e.f & 32) !== 0 && e.wv < t)) {
    ft(e, 1024);
    for (var r = e.first; r !== null; )
      fa(r, t), r = r.next;
  }
}
function ml(e) {
  se === null && (ee === null && Ws(), Ks()), Qt && qs();
}
function bl(e, t) {
  var r = t.last;
  r === null ? t.last = t.first = e : (r.next = e, e.prev = r, t.last = e);
}
function Xt(e, t) {
  var r = se;
  r !== null && (r.f & 8192) !== 0 && (e |= 8192);
  var n = {
    ctx: dt,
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
    r: yi
  }, a = n;
  if ((e & 4) !== 0)
    Wr !== null ? Wr.push(n) : Ft.ensure().schedule(n, 2048);
  else if (t !== null) {
    try {
      en(n);
    } catch (l) {
      throw yt(n), l;
    }
    a.edges === null && a.teardown === null && a.nodes === null && a.first === a.last && // either `null`, or a singular child
    (a.f & 524288) === 0 && (a = a.first, (e & 16) !== 0 && (e & 65536) !== 0 && a !== null && (a.f |= 65536));
  }
  if (a !== null && (a.parent = r, r !== null && bl(a, r), ee !== null && (ee.f & 2) !== 0 && (e & 64) === 0)) {
    var s = (
      /** @type {Derived} */
      ee
    );
    (s.effects ??= []).push(a);
  }
  return n;
}
function wl() {
  return ee !== null && !At;
}
function xl(e) {
  const t = Xt(8, null);
  return ft(t, 1024), t.teardown = e, t;
}
function pr(e) {
  ml();
  var t = (
    /** @type {Effect} */
    se.f
  ), r = !ee && (t & 32) !== 0 && dt !== null && !dt.i;
  if (r) {
    var n = (
      /** @type {ComponentContext} */
      dt
    );
    (n.e ??= []).push(e);
  } else
    return Ni(e);
}
function Ni(e) {
  return Xt(4, e);
}
function Tl(e) {
  Ft.ensure();
  const t = Xt(524352, e);
  return () => {
    yt(t);
  };
}
function yl(e) {
  Ft.ensure();
  const t = Xt(524352, e);
  return (r = {}) => new Promise((n) => {
    r.outro ? Ir(t, () => {
      yt(t), n(void 0);
    }) : (yt(t), n(void 0));
  });
}
function Di(e) {
  return Xt(4, e);
}
function xa(e, t = 0) {
  return Xt(8 | t, e);
}
function $(e, t = [], r = [], n = []) {
  al(n, t, r, (a) => {
    Xt(8, () => {
      e(...a.map(i));
    });
  });
}
function Ta(e, t = 0) {
  var r = Xt(16 | t, e);
  return r;
}
function or(e) {
  return Xt(524320, e);
}
function Ai(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const r = Qt, n = On, a = Fe, s = ee;
    za(!0), zt(null);
    try {
      t.call(null);
    } catch (l) {
      Dn(l, e.parent);
    } finally {
      za(r, n), la(a), zt(s);
    }
  }
}
function ya(e, t = !1) {
  var r = e.first;
  for (e.first = e.last = null; r !== null; ) {
    var n = r.next;
    (r.f & 64) !== 0 ? Si(r) : yt(r, t), r = n;
  }
}
function Rl(e) {
  for (var t = e.first; t !== null; ) {
    var r = t.next;
    (t.f & 64) !== 0 ? (Ra(t), Si(t)) : (t.f & 32) === 0 && yt(t), t = r;
  }
}
function Si(e) {
  e.parent = e.prev = e.next = null, vl(e);
}
function yt(e, t = !0) {
  var r = !1;
  (t || (e.f & 262144) !== 0) && e.nodes !== null && e.nodes.end !== null && (Cl(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), r = !0), e.f |= 33554432, ya(e, t && !r), Aa(e);
  var n = e.nodes && e.nodes.t;
  if (n !== null)
    for (const s of n)
      s.stop();
  Ai(e), e.f ^= 33554432, e.f |= 16384;
  var a = e.parent;
  a !== null && a.first !== null && Ra(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function Cl(e, t) {
  for (; e !== null; ) {
    var r = e === t ? null : /* @__PURE__ */ Ht(e);
    Ia(
      /** @type {ChildNode} */
      e
    ), e = r;
  }
}
function Ra(e) {
  var t = e.parent, r = e.prev, n = e.next;
  r !== null && (r.next = n), n !== null && (n.prev = r), t !== null && (t.first === e && (t.first = n), t.last === e && (t.last = r));
}
function Ir(e, t, r = !0) {
  var n = [];
  e.f |= 256, Fi(e, n, !0);
  var a = () => {
    r && yt(e), t && t();
  }, s = n.length;
  if (s > 0) {
    var l = Fe, o = () => {
      if (!--s) {
        var u = Fe;
        try {
          l && (l.derived_cache.clear(), la(l)), a();
        } finally {
          l && la(u);
        }
      }
    };
    for (var f of n)
      f.out(o);
  } else
    a();
}
function Fi(e, t, r) {
  if ((e.f & 8192) === 0) {
    e.f ^= 8192;
    var n = e.nodes && e.nodes.t;
    if (n !== null)
      for (const o of n)
        (o.is_global || r) && t.push(o);
    for (var a = e.first; a !== null; ) {
      var s = a.next;
      if ((a.f & 64) === 0) {
        var l = (a.f & 65536) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (a.f & 32) !== 0 && (e.f & 16) !== 0;
        Fi(a, t, l ? r : !1);
      }
      a = s;
    }
  }
}
function xn(e) {
  e.f &= -257, Oi(e, !0);
}
function Oi(e, t) {
  if ((e.f & 256) === 0 && (e.f & 8192) !== 0) {
    e.f ^= 8192;
    var r = ga;
    ((e.f & 1024) === 0 || r) && Ft.ensure().schedule(e, 4096);
    for (var n = e.first; n !== null; ) {
      var a = n.next, s = (n.f & 65536) !== 0 || (n.f & 32) !== 0;
      Oi(n, s ? t : !1), n = a;
    }
    var l = e.nodes && e.nodes.t;
    if (l !== null)
      for (const o of l)
        (o.is_global || t) && o.in();
  }
}
function Ii(e, t) {
  if (e.nodes)
    for (var r = e.nodes.start, n = e.nodes.end; r !== null; ) {
      var a = r === n ? null : /* @__PURE__ */ Ht(r);
      Ut(t, r), r = a;
    }
}
let Ya = !1;
function $i() {
  Ya || (Ya = !0, Kl(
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
            t[Gr]?.();
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function kl(e) {
  var t = ee, r = se;
  zt(null), fr(null);
  try {
    return e();
  } finally {
    zt(t), fr(r);
  }
}
function Mi(e, t, r, n = r) {
  e.addEventListener(t, () => kl(r));
  const a = (
    /** @type {any} */
    e[Gr]
  );
  a ? e[Gr] = () => {
    a(), n(!0);
  } : e[Gr] = () => n(!0), $i();
}
let Qt = !1, On = 0;
function za(e, t = Xr) {
  Qt = e, On = t;
}
let Pi = { v: void 0, wv: 0, e: !1, assigned: !1 }, ee = null, At = !1;
function zt(e) {
  ee = e;
}
let se = null;
function fr(e) {
  se = e;
}
let Vt = null;
function Li(e) {
  ee !== null && ((ee.f & 2097152) !== 0 || (ee.f & 2) !== 0) && (Vt ??= /* @__PURE__ */ new Set()).add(e);
}
let Oe = null, Et = 0, Fr = null, xt = null;
function Nl(e) {
  xt = e;
}
let Xr = 1, gr = 0, Er = gr;
function Ua(e) {
  Er = e;
}
let Yt = 0, Tt = null, Qr = 0;
function Ca() {
  Yt !== 0 && (Tt?.clear(), Qr++);
}
function Dl() {
  Yt = 0, Tt = null;
}
function Al(e) {
  if (Tt !== null) {
    var t = Tt.get(e);
    if (t && t.entry.wv === t.wv) return t.entry;
  }
}
function Sl(e, t, r) {
  Tt !== null && r === Qr && Tt.set(e, { entry: t, wv: t.wv });
}
function ka(e = !1) {
  return e || Ca(), ++Xr;
}
function Bi(e) {
  return _e === null ? (Jr(e), e.wv) : (e.f & 2) !== 0 ? gn(
    /** @type {Derived} */
    e
  ).wv : (_e.get(e) ?? e).wv;
}
function Tn(e, t) {
  if (e !== null) {
    Yt !== 0 && _e !== null && (Yt += t.length, Yt > 1e5 && (Tt ??= /* @__PURE__ */ new Map()));
    for (var r = 0; r < t.length; r++)
      if (Bi(e[r]) !== t[r]) return !1;
  }
  return !0;
}
function Na(e, t, r = null) {
  if (e !== null)
    for (var n = 0; n < e.length; n++) {
      var a = e[n];
      if ((a.f & 2) === 0) {
        if (Bi(a) > t) return !0;
        continue;
      }
      var s = (
        /** @type {Derived} */
        a
      );
      if (_e === null ? Jr(
        /** @type {Derived} */
        a
      ) : s = gn(
        /** @type {Derived} */
        a
      ), s.wv > t) {
        var l = s === a ? (a.f & 67108864) !== 0 : !("dv" in s);
        if (l) return !0;
        if (r === null)
          r = /* @__PURE__ */ new Set();
        else if (r.has(s))
          continue;
        if (Na(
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
function Vi(e) {
  return (e.f & 4194320) !== 0 && je?.get_record(e) || e;
}
function Da(e) {
  var t = e.f;
  if ((t & 6144) === 0)
    return !1;
  if ((t & 67108864) !== 0) {
    if (Na(e.deps, e.wv)) return !0;
  } else {
    if ((t & 2048) !== 0)
      return !0;
    var r = Vi(e), n = r.deps, a = r.dv;
    if (a === null) return !0;
    if (_e === null) {
      var s = Yt !== 0, l = Qr;
      if (s && (Yt += a.length, Yt > 1e5 && (Tt ??= /* @__PURE__ */ new Map(), (t & 512) === 0 && Tt.get(
        /** @type {Derived} */
        e
      ) === null)))
        return !1;
      for (var o = 0, f = a.length; o < f; o++) {
        var u = (
          /** @type {Value[]} */
          n[o]
        );
        if (Jr(u), u.wv !== a[o]) return !0;
      }
      s && (t & 514) === 2 && l === Qr && Tt?.set(
        /** @type {Derived} */
        e,
        null
      );
    } else if (!Tn(n, a))
      return !0;
  }
  return (t & 512) !== 0 && ft(e, 1024), !1;
}
function Yi(e, t, r) {
  var n = e.reactions;
  if (n !== null && !(Vt !== null && Vt.has(e)))
    for (var a = r === void 0 ? 2048 : 4096, s = 0; s < n.length; s++) {
      var l = n[s];
      if ((l.f & 2) !== 0) {
        var o = (
          /** @type {Derived} */
          l
        );
        if (r ??= /* @__PURE__ */ new Set(), r.has(o)) continue;
        r.add(o), Yi(o, t, r);
      } else t === l && Ft.ensure().schedule(t, a);
    }
}
let Dr = null;
function Ha({ deps: e, dv: t }) {
  return t === null || t.some((r, n) => (
    /** @type {Value[]} */
    e[n].wv !== r
  ));
}
function Fl(e) {
  return (e & 4194304) === 0 && (e & 32784) !== 32784 ? !1 : je !== null && je === ce;
}
function zi(e) {
  var t = Oe, r = Et, n = Fr, a = xt, s = ee, l = Vt, o = dt, f = At, u = Er, d = e.f;
  Oe = /** @type {null | Value[]} */
  null, Et = 0, Fr = null, xt = null, ee = (d & 96) === 0 ? e : null, Vt = null, pn(e.ctx), At = !1, Er = ++gr;
  var _ = Dr;
  Dr = null;
  try {
    e.f |= 2097152;
    var w = (
      /** @type {Function} */
      e.fn
    ), C = w();
    if (e.f |= 32768, Ga(e, d, C, !1), bi() && xt !== null && !At && // bail out if the effect didn't read anything
    (Oe !== null || Et > 0) && (e.f & 6146) === 0)
      for (var F = 0; F < /** @type {Source[]} */
      xt.length; F++)
        Yi(
          xt[F],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if (gr++, s.deps !== null)
        for (let p = 0; p < r; p += 1)
          s.deps[p].rv = gr;
      if (t !== null)
        for (const p of t)
          p.rv = gr;
      xt !== null && (a === null ? a = xt : a.push(.../** @type {Source[]} */
      xt));
    }
    return C;
  } catch (p) {
    var z = p;
    try {
      z = Hs(p);
    } finally {
      Ga(e, d, z, z === p);
    }
    return z;
  } finally {
    Dr?.signal, e.f ^= 2097152, Oe = t, Et = r, Fr = n, xt = a, ee = s, Vt = l, pn(o), At = f, Er = u, Dr = _;
  }
}
function Ga(e, t, r, n) {
  var a = e.deps, s = Et + (Oe === null ? 0 : Oe.length), l = e.dv;
  if ((e.f & 16384) === 0) {
    if ((t & 2) !== 0 && Qt) {
      for (var o = 0, f = 0; f < s; f++) {
        var u = f < Et ? (
          /** @type {Value[]} */
          a[f]
        ) : (
          /** @type {Value[]} */
          Oe[f - Et]
        );
        o = Math.max(o, Zi(u));
      }
      Pi = {
        v: r,
        wv: o,
        e: n,
        assigned: (t & 67108864) !== 0
      };
      return;
    }
    if ((t & 2) !== 0 && _e === null && lr !== null && lr.next !== null && Hi(
      /** @type {Derived} */
      e,
      t
    ), Oe === null && _e === null && l !== null && s === a?.length && e.edges === a && (t & 4194320) === 0) {
      for (var d = 0; d < s; d++) l[d] = a[d].wv;
      l.length !== s && (l.length = s), (t & 2) !== 0 && Ui(
        /** @type {Derived} */
        e,
        r,
        n
      );
      return;
    }
    Ol(e, t, s, r, n);
  }
}
function Ui(e, t, r) {
  var n = e.f & -67108865;
  (r || (n & 8388608) !== 0 || !e.equals(t)) && (e.v = t, e.wv = ka(!0), n = r ? n | 8388608 : n & -8388609), e.f = n, sn(e);
}
function Ol(e, t, r, n, a) {
  var s = Fl(t);
  if (_e !== null && (t & 2) !== 0) {
    var l = _e.get(
      /** @type {Derived} */
      e
    );
    l !== void 0 && l.wv !== /** @type {Derived} */
    e.wv && (s = !0);
  }
  var o = e.deps, f = o;
  (Oe !== null || Et !== o?.length) && (f = Et === 0 ? Oe : (
    /** @type {Value[]} */
    o.slice(0, Et).concat(Oe ?? [])
  ));
  for (var u = !s && _e === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
    var _ = (
      /** @type {Value[]} */
      f[d]
    );
    u[d] = Il(_), _e !== null && (t & 2) !== 0 && (u[d] !== _.wv || (_.f & 1026) === 2) && (s = !0);
  }
  u.length !== r && (u.length = r), !s && _e !== null && (t & 2) !== 0 && Hi(
    /** @type {Derived} */
    e,
    t
  );
  var w = s || qi(e), C = wl() && (e.f & 512) !== 0, F = e.edges;
  if (s && F !== null) {
    if (Oe !== null) {
      e.edges = F = F.slice();
      for (_ of Oe)
        Mr.call(F, _) || (F.push(_), C && (_.reactions ??= []).push(e));
    }
  } else if (!w && F === o) {
    if (F !== null)
      for (d = Et; d < F.length; d++) yn(e, F[d]);
    if (C && Oe !== null)
      for (_ of Oe) (_.reactions ??= []).push(e);
    e.edges = f;
  } else {
    var z = new Set(f);
    if (w)
      for (var p = lr; p !== null; p = p.next)
        for (_ of p.records?.get(e)?.deps ?? []) z.add(_);
    var U = w ? Array.from(z) : f;
    for (_ of F ?? [])
      z.delete(_) || yn(e, _);
    if (C)
      for (_ of z) (_.reactions ??= []).push(e);
    e.edges = U;
  }
  if (s) {
    var O = (
      /** @type {Batch} */
      je
    );
    (O.records ??= /* @__PURE__ */ new Map()).set(
      e,
      (t & 2) !== 0 ? {
        deps: f,
        dv: u,
        v: n,
        e: a,
        wv: $l(
          /** @type {Derived} */
          e,
          O,
          n,
          a
        ),
        ac: Dr
      } : { deps: f, dv: u, ac: Dr }
    );
  } else
    e.deps = f, e.dv = u, (t & 2) !== 0 && (Ui(
      /** @type {Derived} */
      e,
      n,
      a
    ), je?.records?.delete(e));
}
function Hi(e, t) {
  var r = e.dv;
  if (
    // no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
    !(r === null || r.length === 0 || // an assigned value isn't a run, see `get_view`
    (t & 67108864) !== 0)
  )
    for (var n, a = lr; a !== null; a = a.next)
      a !== je && !a.records?.has(e) && (n ??= {
        deps: e.deps,
        dv: r.slice(),
        v: e.v,
        wv: e.wv,
        e: (t & 8388608) !== 0
      }, (a.records ??= /* @__PURE__ */ new Map()).set(e, n));
}
function Il(e) {
  if (_e === null) return e.wv;
  if ((e.f & 2) !== 0) {
    var t = (
      /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
      hr
    ), r = t.get(
      /** @type {Derived} */
      e
    );
    return r !== void 0 ? r.wv : Fr?.get(
      /** @type {Derived} */
      e
    ) ?? -1;
  }
  return (_e.get(e) ?? e).wv;
}
function $l(e, t, r, n) {
  if (!n) {
    var a = (
      /** @type {DerivedRecord | undefined} */
      t.get_record(e)
    );
    if (a !== void 0 && !a.e && e.equals.call(a, r))
      return a.wv;
    if ((e.f & 8388608) === 0 && e.equals(r)) return e.wv;
  }
  return ka(!0);
}
function Gi(e, t) {
  if (e.deps = t.deps, e.dv = (e.f & 2) !== 0 ? t.dv.slice() : t.dv, (e.f & 2) !== 0) {
    var r = (
      /** @type {Derived} */
      e
    );
    r.v = t.v, r.wv = /** @type {number} */
    t.wv, r.f = (t.e ? r.f | 8388608 : r.f & -8388609) & -67108865, sn(r);
  }
  e.ac = t.ac ?? null, t.ac = null;
}
function qi(e) {
  for (var t = lr; t !== null; t = t.next)
    if (t.records?.has(e)) return !0;
  return !1;
}
function Ml(e) {
  var t = e.edges, r = e.deps;
  if (!(t === r || qi(e))) {
    for (
      var n of
      /** @type {Value[]} */
      t
    )
      (r === null || !Mr.call(r, n)) && yn(e, n);
    e.edges = r;
  }
}
function Ki(e, t) {
  var r = e.reactions ??= [];
  Mr.call(r, t) || r.push(t);
}
function yn(e, t) {
  let r = t.reactions;
  if (r !== null) {
    var n = Ls.call(r, e);
    if (n !== -1) {
      var a = r.length - 1;
      a === 0 ? r = t.reactions = null : (r[n] = r[a], r.pop());
    }
  }
  if (r === null && (t.f & 2) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (Oe === null || !Mr.call(Oe, t))) {
    var s = (
      /** @type {Derived} */
      t
    );
    (s.f & 512) !== 0 && (s.f ^= 512, hr?.delete(s)), s.v !== et && sn(s), ul(s), Aa(s);
  }
}
function Aa(e) {
  var t = e.edges;
  if (t !== null)
    for (var r = 0; r < t.length; r++)
      yn(e, t[r]);
}
function en(e) {
  var t = e.f;
  if ((t & 16384) === 0) {
    ft(e, 1024);
    var r = se;
    se = e;
    try {
      if ((t & 16777232) !== 0 ? Rl(e) : ya(e), Ai(e), (e.f & 16384) !== 0) return;
      var n = zi(e);
      e.teardown = typeof n == "function" ? n : null, (t & 96) === 0 && (e.wv = Xr);
      var a;
      gi && tl && (e.f & 2048) !== 0 && e.edges;
    } finally {
      se = r;
    }
  }
}
async function Pl() {
  await Promise.resolve(), Bt();
}
function i(e) {
  var t = e.f, r = (t & 2) !== 0, n = !1, a = null;
  if (ee !== null && !At) {
    var s = se !== null && (se.f & 16384) !== 0;
    if (!s && (Vt === null || !Vt.has(e))) {
      n = r && (e.f & 512) === 0 && (ee.f & 512) !== 0;
      var l = ee.deps;
      if ((ee.f & 2097152) !== 0)
        e.rv < gr && (e.rv = gr, Oe === null && l !== null && l[Et] === e ? Et++ : Oe === null ? Oe = [e] : Oe.push(e));
      else {
        a = ee;
        var o = ee.edges;
        (o === null || !Mr.call(o, e)) && (ee.edges = o === null ? [e] : [...o, e]), Ki(e, ee);
      }
    }
  }
  if (Qt) {
    var f = ji(e);
    if (f !== void 0) {
      if (f.e) throw f.v;
      return f.v;
    }
  }
  var u;
  if (r) {
    var d = (
      /** @type {Derived} */
      e
    ), _ = (d.f & 32768) === 0;
    if (n && (d.f |= 512), (t & 512) === 0 && !_ && Yt === 0) {
      Yt = 1;
      try {
        _e === null ? Jr(d) : u = gn(d);
      } finally {
        Dl();
      }
    } else _e === null ? Jr(d) : u = gn(d);
    if (u !== void 0 && (d.f & 512) === 0 && ee !== null && !At && (ee.f & 2097152) !== 0) {
      var w = (Fr ??= /* @__PURE__ */ new Map()).get(d);
      Fr.set(d, w === void 0 || w === u.wv ? u.wv : -1);
    }
    n && !_ && (Ri(d), Wi(d));
  } else _e !== null && (u = _e.get(e));
  if (a !== null && Ll(a, e, u === void 0 ? e.wv : u.wv), u !== void 0 && u !== e) {
    if (u.e) throw u.v;
    return u.v;
  }
  if ((e.f & 8388608) !== 0)
    throw e.v;
  return e.v;
}
function Ll(e, t, r) {
  var n = Vi(e), a = n.deps;
  n.dv !== null && (a === null || !Mr.call(a, t)) && (n.deps = a === null ? [t] : [...a, t], n.dv.push(r));
}
function Wi(e) {
  if (e.f |= 512, e.edges !== null)
    for (const t of e.edges)
      Ki(t, e), (t.f & 2) !== 0 && (t.f & 512) === 0 && (Ri(
        /** @type {Derived} */
        t
      ), Wi(
        /** @type {Derived} */
        t
      ));
}
function ji(e) {
  var t = e.wv > On ? void 0 : Fe?.reverted_values.get(e);
  if ((e.f & 2) === 0) return t;
  var r = (
    /** @type {Derived} */
    e
  ), n = (Fe ?? bn()).derived_cache, a = n.get(r);
  if (a !== void 0) return a;
  var s = t ?? _e?.get(r), l = s === void 0 ? (r.f & 67108864) !== 0 : s.assigned, o = s === void 0 && !l ? r.dv : null, f = r.deps ?? [], u = l || o !== null, d = o?.length ?? f.length;
  s ??= {
    v: r.v,
    wv: r.wv,
    e: (r.f & 8388608) !== 0,
    assigned: (r.f & 67108864) !== 0
  };
  for (var _ = 0; u && _ < d; _++) {
    var w = Zi(f[_]);
    u = o === null ? w <= s.wv : w === o[_];
  }
  return u ? a = s : (Fn(r), a = Pi, s.wv < a.wv && !s.e && !a.e && r.equals.call(s, a.v) && (a.wv = s.wv)), n.set(r, a), a;
}
function Zi(e) {
  return (ji(e) ?? _e?.get(e) ?? e).wv;
}
function Sa(e) {
  var t = At;
  try {
    return At = !0, e();
  } finally {
    At = t;
  }
}
function zn(e) {
  return (_e?.get(e) ?? e).v;
}
function qa(e) {
  var t = Qt && e.wv <= On ? Fe?.reverted_values.get(e) : void 0;
  return (t ?? _e?.get(e) ?? e).v;
}
function Pt(e) {
  if (typeof e != "object" || e === null || Ar in e || di in e)
    return e;
  const t = Ei(e);
  if (t !== Vs && t !== Ys)
    return e;
  var r = /* @__PURE__ */ new Map(), n = kn(e), a = /* @__PURE__ */ H(0), s = Er, l = (f) => {
    if (Er === s)
      return f();
    var u = ee, d = Er;
    zt(null), Ua(s);
    var _ = f();
    return zt(u), Ua(d), _;
  };
  n && r.set("length", /* @__PURE__ */ H(
    /** @type {any[]} */
    e.length
  ));
  var o = (f, u) => l(() => {
    var d = u?.writable ? u.value : et, _ = /* @__PURE__ */ H(d);
    try {
      _.v = Pt(d);
    } catch {
    }
    return _;
  });
  return new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(f, u, d) {
        (!("value" in d) || d.configurable === !1 || d.enumerable === !1 || d.writable === !1) && Js(), qr(a);
        var _ = r.get(u);
        return _ === void 0 ? l(() => {
          var w = /* @__PURE__ */ H(d.value);
          return r.set(u, w), w;
        }) : nr(_, d.value, !0), !0;
      },
      deleteProperty(f, u) {
        qr(a);
        var d = r.get(u);
        return d === void 0 && u in f && (d = o(u, ar(f, u)), r.set(u, d)), d !== void 0 && (nr(d, et), Pa(a)), !0;
      },
      get(f, u, d) {
        if (u === Ar)
          return e;
        var _ = r.get(u), w = u in f;
        if (_ === void 0 && (!w || ar(f, u)?.writable) && (_ = l(() => {
          var F = Pt(w ? f[u] : et), z = /* @__PURE__ */ H(F);
          return z;
        }), r.set(u, _)), _ !== void 0) {
          var C = i(_);
          return C === et ? void 0 : C;
        }
        return Reflect.get(f, u, d);
      },
      getOwnPropertyDescriptor(f, u) {
        this.has?.(f, u);
        var d = Reflect.getOwnPropertyDescriptor(f, u), _ = r.get(u);
        if (_ !== void 0) {
          var w = i(_);
          if (w === et)
            return;
          if (d && "value" in d)
            d.value = w;
          else
            return {
              enumerable: !0,
              configurable: !0,
              value: w,
              writable: !0
            };
        }
        return d;
      },
      has(f, u) {
        if (u === Ar)
          return !0;
        var d = r.get(u), _ = d === void 0 && Reflect.has(f, u);
        if (d !== void 0 || (se !== null || ee !== null) && (!_ || ar(f, u)?.writable)) {
          d === void 0 && (d = l(() => {
            var C = _ ? Pt(f[u]) : et, F = /* @__PURE__ */ H(C);
            return F;
          }), r.set(u, d));
          var w = i(d);
          return w !== et;
        }
        return _;
      },
      set(f, u, d, _) {
        qr(a);
        var w = r.get(u), C = u in f;
        if (n && u === "length")
          for (var F = d; F < zn(
            /** @type {Source<number>} */
            w
          ); F += 1) {
            var z = r.get(F + "");
            z === void 0 && F in f && (z = o(F + "", ar(f, F)), r.set(F + "", z)), z !== void 0 && nr(z, et);
          }
        var p = ar(f, u);
        if (w === void 0)
          (!C || p?.writable) && (w = o(u, p), nr(w, Pt(d)), r.set(u, w));
        else {
          C = zn(w) !== et;
          var U = l(() => Pt(d));
          nr(w, U);
        }
        if (p?.set && p.set.call(_, d), !C) {
          if (n && typeof u == "string") {
            var O = (
              /** @type {Source<number>} */
              r.get("length")
            ), B = Number(u);
            Number.isInteger(B) && B >= zn(O) && nr(O, B + 1);
          }
          Pa(a);
        }
        return !0;
      },
      ownKeys(f) {
        i(a);
        var u = Reflect.ownKeys(f).filter((w) => {
          var C = r.get(w);
          return C === void 0 || qa(C) !== et;
        });
        for (var [d, _] of r)
          qa(_) !== et && !(d in f) && u.push(d);
        return u;
      },
      setPrototypeOf() {
        Xs();
      }
    }
  );
}
function Ka(e) {
  try {
    if (e !== null && typeof e == "object" && Ar in e)
      return e[Ar];
  } catch {
  }
  return e;
}
function Ji(e, t) {
  return Object.is(Ka(e), Ka(t));
}
var Wa, Xi = mi, Qi = mi;
function Bl() {
  if (Wa === void 0) {
    Wa = window;
    var e = Element.prototype, t = Node.prototype, r = Text.prototype;
    Xi = ar(t, "firstChild").get, Qi = ar(t, "nextSibling").get, $a(e) && (e[ta] = void 0, e[vi] = null, e[ra] = void 0, e.__e = void 0), $a(r) && (r[na] = void 0);
  }
}
function Vl(e) {
  return document.createTextNode(e);
}
function tn() {
  return document.createTextNode("");
}
function $r() {
  return document.createTextNode("");
}
// @__NO_SIDE_EFFECTS__
function gt(e) {
  return (
    /** @type {TemplateNode | null} */
    Xi.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function Ht(e) {
  return (
    /** @type {TemplateNode | null} */
    Qi.call(e)
  );
}
function m(e, t) {
  if (!K)
    return /* @__PURE__ */ gt(e);
  var r = /* @__PURE__ */ gt(Z);
  if (r === null)
    r = /** @type {TemplateNode} */
    Ut(Z, tn());
  else if (t && Gt(r) !== nn) {
    var n = tn();
    return dr(r, n), mt(n), n;
  }
  return t && In(
    /** @type {Text} */
    r
  ), mt(r), r;
}
function ke(e, t = !1) {
  if (!K) {
    var r = /* @__PURE__ */ gt(e);
    return zl(r) && br(r) === "" ? /* @__PURE__ */ Ht(r) : r;
  }
  if (t) {
    if (Gt(Z) !== nn) {
      var n = tn();
      return Z && dr(Z, n), mt(n), n;
    }
    In(
      /** @type {Text} */
      Z
    );
  }
  return Z;
}
function b(e, t = !1) {
  if (!K)
    return /* @__PURE__ */ gt(e);
  var r = m(e, t);
  return h(e), r;
}
function v(e, t = 1, r = !1) {
  let n = K ? Z : e;
  for (var a; t--; )
    a = n, n = /** @type {TemplateNode} */
    /* @__PURE__ */ Ht(n);
  if (!K)
    return n;
  if (r) {
    if (Gt(n) !== nn) {
      var s = tn();
      return n === null ? a && Ul(a, s) : dr(n, s), mt(s), s;
    }
    In(
      /** @type {Text} */
      n
    );
  }
  return mt(n), n;
}
function es(e) {
  e.textContent = "";
}
function ts() {
  if (ir === null) return !1;
  var e = (
    /** @type {Effect} */
    se.f
  );
  return (e & 32768) !== 0;
}
function rs(e, t, r) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElement(e)
  );
}
function rn() {
  return document.createDocumentFragment();
}
function Yl(e = "") {
  return document.createComment(e);
}
function ns(e, t, r = "") {
  if (t.startsWith("xlink:")) {
    e.setAttributeNS("http://www.w3.org/1999/xlink", t, r);
    return;
  }
  return e.setAttribute(t, r);
}
function In(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && Gt(t) === nn; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
function zl(e) {
  return e instanceof Comment;
}
function Gt(e) {
  if (e != null)
    return e.nodeType;
}
function Fa(e) {
  return e.nodeName;
}
function Oa(e) {
  return (
    /** @type {TemplateNode | null} */
    e.lastChild
  );
}
function as(e) {
  return (
    /** @type {TemplateNode | null} */
    e.parentNode
  );
}
function Ut(e, t) {
  return e.appendChild(t);
}
function dr(e, t) {
  e.before(t);
}
function Ul(e, t) {
  e.after(t);
}
function Ia(e) {
  e.remove();
}
function Hl(e, t) {
  return (
    /** @type {ChildNode} */
    e.removeChild(t)
  );
}
function Gl(e, t) {
  e.nodeValue = t;
}
function br(e) {
  return e.nodeValue;
}
function $n(e, t) {
  return e.getAttribute(t);
}
function Mn(e, t) {
  e.removeAttribute(t);
}
function da(e, t) {
  return e.hasAttribute(t);
}
function ql(e, t) {
  e.innerHTML = t;
}
function is(e, t) {
  return document.importNode(e, t);
}
function Kl(e, t, r, n) {
  e.addEventListener(t, r, n);
}
function Wl(e, t, r, n) {
  e.style.setProperty(t, r, n);
}
function jl(e, t) {
  e.style.removeProperty(t);
}
function Zl(e, t) {
  e.style.cssText = t;
}
function Jl(e, t, r) {
  e.classList.toggle(t, r);
}
Bl();
const Xl = "5";
typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(Xl);
const Ql = ":host{display:block}.bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.bar.start{justify-content:flex-start;gap:8px}.tabs{display:flex;gap:6px;flex-wrap:wrap}.tab{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid transparent;background:transparent;color:var(--nx-muted, #697584);font:inherit;cursor:pointer}.tab:hover{color:var(--nx-ink, #18222e)}.tab.active{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);font-weight:600}.panel{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px}h2,h3{margin:0 0 10px;font-size:1.05rem}.detail-title{font-size:1.2rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:14px}.card{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);display:flex;flex-direction:column;gap:2px;color:var(--nx-muted, #697584)}.num{font-size:1.8rem;font-weight:700;color:var(--nx-ink, #18222e)}.kv{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:6px 18px;margin:0}.kv dt{color:var(--nx-muted, #697584)}.kv dd{margin:0;overflow-wrap:anywhere}.mono{font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.9em}.muted{color:var(--nx-muted, #697584)}.small{font-size:.85em;margin:8px 0 0}.list{margin:0;padding-left:18px}.badge{display:inline-block;padding:2px 10px;border-radius:99px;font-size:.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e)}.badge.ok{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854)}.badge.warn{background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117)}.badge.bad{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e)}.meters{display:grid;gap:14px;margin-bottom:14px}.meter{height:10px;border-radius:99px;background:var(--nx-line, #e2e7ec);overflow:hidden;margin-top:4px}.meter span{display:block;height:100%;background:var(--nx-accent, #286854)}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top}th{color:var(--nx-muted, #697584);font-weight:600;font-size:.85rem}.link{display:inline-flex;align-items:flex-start;background:none;border:0;padding:0;min-height:44px;font:inherit;font-weight:600;color:var(--nx-accent, #286854);cursor:pointer;text-align:left}.link:hover{text-decoration:underline}.alert{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px}.alert p{margin:0 0 8px}.btn{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer}.btn:hover{border-color:var(--nx-accent, #286854)}.btn:focus-visible,.tab:focus-visible,.link:focus-visible,select:focus-visible,.log:focus-visible{outline:2px solid var(--nx-accent, #286854);outline-offset:2px}.tail{display:flex;align-items:center;gap:8px;color:var(--nx-muted, #697584)}select{min-height:36px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;padding:0 8px}.log{margin:10px 0 0;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--nx-bg, #f5f6f8);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius-sm, 8px);padding:12px;font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.85rem}.app-row{overflow-wrap:anywhere}.app-row .link{align-items:center;font-size:1.04rem;overflow-wrap:anywhere}.identity,.controls,.symbol,.launch{display:flex;align-items:center;gap:10px}.identity,.identity>div{min-width:0}.controls{flex-wrap:wrap;margin-top:12px}.symbol{width:44px;height:44px;flex-shrink:0;justify-content:center;color:var(--nx-accent);background:var(--nx-soft);border-radius:var(--nx-radius-sm,8px)}.launch{text-decoration:none;color:var(--nx-accent);font-weight:600;box-sizing:border-box}.danger{color:var(--nx-red,#b3261e)}.confirm{padding:14px;margin-top:12px;background:var(--nx-bg);border-radius:var(--nx-radius-sm,8px)}.confirm input{display:block;margin-top:6px;max-width:100%;width:28em;box-sizing:border-box;padding:10px;border:1px solid var(--nx-line);border-radius:8px;font:inherit;color:inherit;background:var(--nx-panel)}button:disabled{opacity:.55;cursor:default}.check-row{border-top:1px solid var(--nx-line);margin-top:12px;padding-top:12px;overflow-wrap:anywhere}.check-row .controls,.controls .small{margin-top:0}";
let Vr = null;
function eo(e) {
  e && (Vr || (Vr = new CSSStyleSheet(), Vr.replaceSync(Ql)), e.adoptedStyleSheets.includes(Vr) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, Vr]));
}
function to(e) {
  return class extends e {
    constructor() {
      super(), eo(this.$$shadowRoot ?? this.shadowRoot);
    }
  };
}
const ro = ["touchstart", "touchmove"];
function no(e) {
  return ro.includes(e);
}
const zr = /* @__PURE__ */ Symbol("events"), Un = /* @__PURE__ */ Symbol("propagation stopped at"), ss = /* @__PURE__ */ new Set(), va = /* @__PURE__ */ new Set();
function Ce(e, t, r) {
  (t[zr] ??= {})[e] = r;
}
function ls(e) {
  for (var t = 0; t < e.length; t++)
    ss.add(e[t]);
  for (var r of va)
    r(e);
}
const dn = /* @__PURE__ */ new Map();
function ao(e) {
  var t = /* @__PURE__ */ new Set(), r = (n) => {
    for (var a = 0; a < n.length; a++) {
      var s = n[a];
      if (!t.has(s)) {
        t.add(s);
        var l = no(s);
        for (const u of [e, document]) {
          var o = dn.get(u);
          o === void 0 && (o = /* @__PURE__ */ new Map(), dn.set(u, o));
          var f = o.get(s);
          f === void 0 ? (u.addEventListener(s, ja, { passive: l }), o.set(s, 1)) : o.set(s, f + 1);
        }
      }
    }
  };
  return r(Nn(ss)), va.add(r), () => {
    for (var n of t)
      for (const l of [e, document]) {
        var a = (
          /** @type {Map<string, number>} */
          dn.get(l)
        ), s = (
          /** @type {number} */
          a.get(n)
        );
        --s == 0 ? (l.removeEventListener(n, ja), a.delete(n), a.size === 0 && dn.delete(l)) : a.set(n, s);
      }
    va.delete(r);
  };
}
let Hn = null, Gn = !1;
function ja(e) {
  var t = this, r = e.cancelBubble;
  if (!(r && e[Un] === t)) {
    r || delete e[Un];
    var n = (
      /** @type {Node} */
      t.ownerDocument
    ), a = e.type, s = e.composedPath?.() || [], l = (
      /** @type {null | Element} */
      s[0] || e.target
    );
    Hn = e, Gn || (Gn = !0, setTimeout(() => {
      Gn = !1, Hn = null;
    }));
    var o = 0, f = Hn === e && e[zr];
    if (f) {
      var u = s.indexOf(f);
      if (u !== -1 && (t === document || t === /** @type {any} */
      window)) {
        e[zr] = t;
        return;
      }
      var d = s.indexOf(t);
      if (d === -1)
        return;
      u <= d && (o = u);
    }
    if (l = /** @type {Element} */
    s[o] || e.target, l !== t) {
      Zr(e, "currentTarget", {
        configurable: !0,
        get() {
          return l || n;
        }
      });
      var _ = ee, w = se;
      zt(null), fr(null);
      try {
        for (var C, F = []; l !== null && l !== t; ) {
          try {
            var z = l[zr]?.[a];
            z != null && (!/** @type {any} */
            l.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e.target === l) && z.call(l, e);
          } catch (p) {
            C ? F.push(p) : C = p;
          }
          if (e.cancelBubble) {
            r || (e[Un] = t);
            break;
          }
          o++, l = o < s.length ? (
            /** @type {Element} */
            s[o]
          ) : null;
        }
        if (C) {
          for (let p of F)
            queueMicrotask(() => {
              throw p;
            });
          throw C;
        }
      } finally {
        l = null, e[zr] = t, delete e.currentTarget, zt(_), fr(w);
      }
    }
  }
}
const io = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function so(e) {
  return (
    /** @type {string} */
    io?.createHTML(e) ?? e
  );
}
function os(e) {
  var t = rs("template");
  return ql(t, so(e.replaceAll("<!>", "<!---->"))), t.content;
}
function St(e, t) {
  var r = (
    /** @type {Effect} */
    se
  );
  r.nodes === null && (r.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function g(e, t) {
  var r = (t & _i) !== 0, n, a = !e.startsWith("<!>");
  return () => {
    if (K)
      return St(Z, null), Z;
    n === void 0 && (n = os(a ? e : "<!>" + e), r || (n = /** @type {TemplateNode} */
    /* @__PURE__ */ gt(n)));
    var s = (
      /** @type {TemplateNode} */
      is(n, !0)
    );
    if (r) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ gt(s)
      ), o = (
        /** @type {TemplateNode} */
        Oa(s)
      );
      St(l, o);
    } else
      St(s, s);
    return s;
  };
}
// @__NO_SIDE_EFFECTS__
function lo(e, t, r = "svg") {
  var n = !e.startsWith("<!>"), a = (t & _i) !== 0, s = `<${r}>${n ? e : "<!>" + e}</${r}>`, l;
  return () => {
    if (K)
      return St(Z, null), Z;
    if (!l) {
      var o = (
        /** @type {DocumentFragment} */
        os(s)
      ), f = (
        /** @type {Element} */
        /* @__PURE__ */ gt(o)
      );
      if (a)
        for (l = rn(); /* @__PURE__ */ gt(f); )
          Ut(
            l,
            /** @type {TemplateNode} */
            /* @__PURE__ */ gt(f)
          );
      else
        l = /** @type {Element} */
        /* @__PURE__ */ gt(f);
    }
    var u = (
      /** @type {TemplateNode} */
      is(l, !0)
    );
    if (a) {
      var d = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ gt(u)
      ), _ = (
        /** @type {TemplateNode} */
        Oa(u)
      );
      St(d, _);
    } else
      St(u, u);
    return u;
  };
}
// @__NO_SIDE_EFFECTS__
function er(e, t) {
  return /* @__PURE__ */ lo(e, t, "svg");
}
function us(e = "") {
  if (!K) {
    var t = Vl(e + "");
    return St(t, t), t;
  }
  var r = Z;
  return Gt(r) !== nn ? (dr(r, r = tn()), mt(r)) : In(
    /** @type {Text} */
    r
  ), St(r, r), r;
}
function vn() {
  if (K)
    return St(Z, null), Z;
  var e = rn(), t = Yl(""), r = $r();
  return Ut(e, t), Ut(e, r), St(t, r), e;
}
function c(e, t) {
  if (K) {
    var r = (
      /** @type {Effect & { nodes: EffectNodes }} */
      se
    );
    ((r.f & 32768) === 0 || r.nodes.end === null) && (r.nodes.end = Z), Cn();
    return;
  }
  e !== null && dr(
    e,
    /** @type {Node} */
    t
  );
}
var oo = 589824;
class uo {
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
  #r = K ? Z : null;
  /** @type {BoundaryProps} */
  #t;
  /** @type {((anchor: Node) => void)} */
  #a;
  /** @type {Effect} */
  #i;
  /** @type {Effect | null} */
  #s = null;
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
  constructor(t, r, n, a) {
    this.#e = t, this.#t = r, this.#a = (s) => {
      var l = (
        /** @type {Effect} */
        se
      );
      l.b = this, l.f |= 128, n(s);
    }, this.parent = /** @type {Effect} */
    se.b, this.transform_error = a ?? this.parent?.transform_error ?? ((s) => s), this.#i = Ta(() => {
      if (K) {
        const s = pa(
          /** @type {TemplateNode} */
          this.#r
        );
        if (Cn(), s.startsWith(aa)) {
          const o = JSON.parse(s.slice(aa.length));
          this.#d(o);
        } else
          this.#c();
      } else
        this.#p();
    }, oo), K && (this.#e = Z);
  }
  #c() {
    var t = K;
    try {
      this.#s = or(() => this.#a(this.#e));
    } catch (r) {
      t && Lt(!0), this.error(r);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #d(t) {
    const r = this.#t.failed, { reset: n, invoke_onerror: a } = this.#h(t);
    An(a), r && (this.#l = or(() => {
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
    const a = () => {
      if (!this.#v()) {
        if (r) {
          Ps();
          return;
        }
        r = !0, n && el(), this.#l !== null && Ir(this.#l, () => {
          this.#l = null;
        }), this.#g(() => {
          this.#p();
        });
      }
    };
    return { reset: a, invoke_onerror: () => {
      if (!this.#v())
        try {
          n = !0, this.#t.onerror?.(t, a), n = !1;
        } catch (l) {
          Dn(l, this.#i && this.#i.parent);
        }
    } };
  }
  #v() {
    return (this.#i.f & 33570816) !== 0;
  }
  #b() {
    this.#t.pending;
  }
  #p() {
    try {
      this.local_pending_count = 0, this.#s = or(() => {
        this.#a(this.#e);
      });
      const n = ga ? this.#t.pending : void 0;
      var t = Ft.ensure(), r;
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
  #g(t) {
    var r = se, n = ee, a = dt;
    fr(this.#i), zt(this.#i), pn(this.#i.ctx);
    try {
      return Ft.ensure(), t();
    } finally {
      fr(r), zt(n), pn(a);
    }
  }
  /**
   * @param {Batch} batch
   */
  is_ready(t) {
    return t.is_boundary_ready(
      /** @type {Effect} */
      this.#s
    );
  }
  reveal() {
    this.is_pending = !1, this.#n && Ir(this.#n, () => {
      this.#n = null;
    }), this.#u && (dr(this.#e, this.#u), this.#u = null);
  }
  /**
   * @param {Effect[]} queue
   */
  queue_effects(t) {
    for (const r of this.#f)
      ft(r, 2048), t.push(r);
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
function E(e, t) {
  var r = t == null ? "" : typeof t == "object" ? `${t}` : t;
  r !== /** @type {any} */
  (e[na] ??= br(e)) && (e[na] = r, Gl(e, `${r}`));
}
function fs(e, t) {
  return ds(e, t);
}
function fo(e, t) {
  t.intro = t.intro ?? !1;
  const r = t.target, n = K, a = Z;
  try {
    for (var s = /* @__PURE__ */ gt(r); s && (Gt(s) !== an || br(s) !== hi); )
      s = /* @__PURE__ */ Ht(s);
    if (!s)
      throw ur;
    Lt(!0), mt(
      /** @type {Comment} */
      s
    );
    const l = ds(e, { ...t, anchor: s });
    return Lt(!1), /**  @type {Exports} */
    l;
  } catch (l) {
    if (l instanceof Error && l.message.split(`
`).some((o) => o.startsWith("https://svelte.dev/e/")))
      throw l;
    return l !== ur && console.warn("Failed to hydrate: ", l), t.recover === !1 && Zs(), es(r), Lt(!1), fs(e, t);
  } finally {
    Lt(n), mt(a);
  }
}
function ds(e, t) {
  return vo(e, t);
}
function vo(e, { target: t, anchor: r, props: n = {}, events: a, context: s, intro: l = !0, transformError: o, renderer: f }) {
  var u = void 0, d = yl(() => {
    var _ = r ?? /** @type {Text} */
    Ut(
      /** @type {Node} */
      t,
      $r()
    );
    new uo(
      /** @type {TemplateNode} */
      _,
      {
        pending: () => {
        }
      },
      (C) => {
        ma({});
        var F = (
          /** @type {ComponentContext} */
          dt
        );
        if (s && (F.c = s), a && (n.$$events = a), K && St(
          /** @type {TemplateNode} */
          C,
          null
        ), u = e(C, n) || wa(), K && (se.nodes.end = Z, Z === null || Gt(Z) !== an || br(Z) !== ha))
          throw Rn(), ur;
        ba();
      },
      o
    );
    var w = f ? null : ao(
      /** @type {EventTarget} */
      t
    );
    return () => {
      if (w?.(), _ !== r) {
        var C = as(
          /** @type {Node} */
          _
        );
        C && Hl(
          C,
          /** @type {ChildNode} */
          _
        );
      }
    };
  });
  return ca.set(u, d), u;
}
let ca = /* @__PURE__ */ new WeakMap();
function co(e, t) {
  const r = ca.get(e);
  return r ? (ca.delete(e), r(t)) : Promise.resolve();
}
class _o {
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
  #a = /* @__PURE__ */ new Set();
  /**
   * Whether to pause (i.e. outro) on change, or destroy immediately.
   * This is necessary for `<svelte:element>`
   */
  #i = !0;
  /**
   * The renderer that was active when this BranchManager was created.
   * Needed so that #commit can push the correct renderer when doing DOM operations
   * outside of an effect context (e.g. as a batch commit callback).
   * @type {Renderer | null}
   */
  #s = null;
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(t, r = !0) {
    this.anchor = t, this.#i = r, this.#s = yi;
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
        xn(n), this.#a.delete(r);
      else {
        var a = this.#t.get(r);
        a && (xn(a.effect), this.#r.set(r, a.effect), this.#t.delete(r), Ia(
          /** @type {ChildNode} */
          Oa(a.fragment)
        ), dr(this.anchor, a.fragment), n = a.effect, n.f &= -33554433);
      }
      this.#l(t);
      for (const [s, l] of this.#r) {
        if (s === r || this.#a.has(s)) continue;
        const o = () => {
          if (Array.from(this.#e.values()).includes(s)) {
            var u = rn();
            Ii(l, u), Ut(u, $r()), this.#t.set(s, { effect: l, fragment: u });
          } else
            yt(l);
          this.#a.delete(s), this.#r.delete(s);
        };
        this.#i || !n ? (this.#a.add(s), Ir(l, o, !1)) : o();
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
    for (const [n, a] of this.#t)
      r.includes(n) || (yt(a.effect), this.#t.delete(n));
  };
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, r) {
    var n = (
      /** @type {Batch} */
      ce
    ), a = ts();
    if (r && !this.#r.has(t) && !this.#t.has(t))
      if (a) {
        var s = rn(), l = $r();
        Ut(s, l);
        var o = or(() => r(l));
        o.f |= 33554432, n.unskip_new_effect(o), this.#t.set(t, { effect: o, fragment: s });
      } else
        this.#r.set(
          t,
          or(() => r(this.anchor))
        );
    if (this.#e.set(n, t), a) {
      for (const [u, d] of this.#r)
        u === t ? n.unskip_effect(d) : n.skip_effect(d);
      for (const [u, d] of this.#t)
        u === t ? n.unskip_effect(d.effect) : n.skip_effect(d.effect);
      n.oncommit(this.#n), n.ondiscard(this.#l);
    } else if (K && (this.anchor = Z), this.#n(n), n !== null && n.has_skipped_branches) {
      var f = this.#r.get(t);
      f !== void 0 && n.unskip_effect(f);
    }
  }
}
function V(e, t, r = !1) {
  var n;
  K && (n = Z, Cn());
  var a = new _o(e), s = r ? 65536 : 0;
  function l(o, f) {
    if (K) {
      var u = pa(
        /** @type {TemplateNode} */
        n
      );
      if (o !== parseInt(u.substring(1))) {
        var d = ia();
        mt(d), a.anchor = d, Lt(!1), a.ensure(o, f), Lt(!0);
        return;
      }
    }
    a.ensure(o, f);
  }
  Ta(() => {
    var o = !1;
    t((f, u = 0) => {
      o = !0, l(u, f);
    }), o || l(-1, null);
  }, s);
}
const Za = [...` 	
\r\f \v\uFEFF`];
function ho(e, t, r) {
  var n = e == null ? "" : "" + e;
  if (t && (n = n ? n + " " + t : t), r) {
    for (var a of Object.keys(r))
      if (r[a])
        n = n ? n + " " + a : a;
      else if (n.length)
        for (var s = a.length, l = 0; (l = n.indexOf(a, l)) >= 0; ) {
          var o = l + s;
          (l === 0 || Za.includes(n[l - 1])) && (o === n.length || Za.includes(n[o])) ? n = (l === 0 ? "" : n.substring(0, l)) + n.substring(o + 1) : l = o;
        }
  }
  return n === "" ? null : n;
}
function Ja(e, t = !1) {
  var r = t ? " !important;" : ";", n = "";
  for (var a of Object.keys(e)) {
    var s = e[a];
    s != null && s !== "" && (n += " " + a + ": " + s + r);
  }
  return n;
}
function po(e, t) {
  if (t) {
    var r = "", n, a;
    return Array.isArray(t) ? (n = t[0], a = t[1]) : n = t, n && (r += Ja(n)), a && (r += Ja(a, !0)), r = r.trim(), r === "" ? null : r;
  }
  return String(e);
}
function Jt(e, t) {
  return t;
}
function go(e, t, r) {
  for (var n = [], a = t.length, s, l = 0; l < a; l++) {
    let d = t[l];
    Ir(
      d,
      () => {
        if (s) {
          if (s.pending.delete(d), s.done.add(d), s.pending.size === 0) {
            var _ = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            _a(e, Nn(s.done)), _.delete(s), _.size === 0 && (e.outrogroups = null);
          }
        } else
          n.push(d);
      },
      !1
    );
  }
  if (n.length === a) {
    var o = r !== null && e.pending.size === 0;
    if (o) {
      var f = (
        /** @type {Element} */
        r
      ), u = (
        /** @type {Element} */
        as(f)
      );
      es(u), Ut(u, f), e.items.clear();
    }
    _a(e, t, !o);
  } else {
    s = {
      pending: new Set(t),
      done: new Set(n)
    };
    for (const d of n)
      s.pending.delete(d);
    (e.outrogroups ??= /* @__PURE__ */ new Set()).add(s);
  }
}
function vs(e) {
  var t = /* @__PURE__ */ new Set();
  for (const r of e.pending.values())
    for (const n of r)
      t.add(
        /** @type {EachItem} */
        e.items.get(n).e
      );
  return t;
}
function _a(e, t, r = !0) {
  for (var n = e.pending.size > 0 ? vs(e) : void 0, a = 0; a < t.length; a++) {
    var s = t[a];
    if (n?.has(s)) {
      s.f |= 33554432;
      const l = rn();
      Ii(s, l), s !== e.effect.last && (Dt(e, s.prev, s.next), Dt(e, e.effect.last, s), Dt(e, s, null));
    } else
      yt(t[a], r);
  }
}
function Eo(e, t) {
  if (e.outrogroups !== null) {
    for (const r of e.outrogroups)
      if (r.pending.has(t) || r.done.has(t)) return !0;
  }
  return !1;
}
var Xa = /* @__PURE__ */ new WeakMap(), Qa = {};
function ei() {
  var e = Xa.get(Qa);
  if (e) return e;
  var t = $r();
  return Xa.set(Qa, t), t;
}
function tt(e, t, r, n, a, s = null) {
  var l = e, o = /* @__PURE__ */ new Map(), f = (t & ci) !== 0;
  if (f) {
    var u = (
      /** @type {Element} */
      e
    );
    l = K ? mt(/* @__PURE__ */ gt(u)) : (
      /** @type {Text} */
      Ut(u, $r())
    );
  }
  K && Cn();
  var d = null, _ = /* @__PURE__ */ ll(() => {
    var B = r();
    return (
      /** @type {V[]} */
      kn(B) ? B : B == null ? [] : Nn(B)
    );
  }), w = /* @__PURE__ */ new Map(), C = !0;
  function F(B) {
    if ((O.effect.f & 16384) === 0) {
      O.pending.delete(B);
      var Y = i(_);
      O.fallback = d, mo(O, Y, l, t, n), d !== null && (Y.length === 0 ? (d.f & 33554432) === 0 ? xn(d) : (d.f ^= 33554432, Ur(d, null, l)) : Ir(d, () => {
        d = null;
      })), p();
    }
  }
  function z(B) {
    O.pending.delete(B), (O.effect.f & 16384) === 0 && p();
  }
  function p() {
    for (var B, Y = O.effect.last; Y !== null; ) {
      var ie = Y.prev;
      if ((Y.f & 32) !== 0 && Y !== d) {
        if ((Y.f & 33554432) === 0) break;
        B ??= vs(O), !B.has(Y) && !Eo(O, Y) && yt(Y);
      }
      Y = ie;
    }
  }
  var U = Ta(() => {
    var B = (
      /** @type {V[]} */
      i(_)
    ), Y = B.length;
    let ie = !1;
    if (K) {
      var Ze = pa(l) === pi;
      Ze !== (Y === 0) && (l = ia(), mt(l), Lt(!1), ie = !0);
    }
    for (var ve = /* @__PURE__ */ new Set(), ue = (
      /** @type {Batch} */
      ce
    ), $e = ts(), Ne = 0; Ne < Y; Ne += 1) {
      K && Gt(Z) === an && br(Z) === ha && (l = /** @type {Comment} */
      Z, ie = !0, Lt(!1));
      var qe = B[Ne], Ie = n(qe, Ne), Pe = C ? null : o.get(Ie);
      Pe ? (Pe.v && mn(Pe.v, qe), Pe.i && mn(Pe.i, Ne), $e && ue.unskip_effect(Pe.e)) : (Pe = bo(
        o,
        C ? l : ei(),
        qe,
        Ie,
        Ne,
        a,
        t,
        r
      ), C || (Pe.e.f |= 33554432, $e && ue.unskip_new_effect(Pe.e)), o.set(Ie, Pe)), ve.add(Ie);
    }
    if (Y === 0 && s && !d && (C ? d = or(() => s(l)) : (d = or(() => s(ei())), d.f |= 33554432, $e && ue.unskip_new_effect(d))), $e && d !== null && (Y === 0 ? ue.unskip_effect(d) : ue.skip_effect(d)), Y > ve.size && Gs(), K && Y > 0 && mt(ia()), !C) {
      if (w.set(ue, ve), $e) {
        for (const [Rt, vt] of o)
          ve.has(Rt) || ue.skip_effect(vt.e);
        ue.oncommit(F), ue.ondiscard(z);
      } else if (F(ue), ue !== null && ue.has_skipped_branches) {
        for (const Rt of ve) {
          var Le = o.get(Rt);
          Le !== void 0 && ue.unskip_effect(Le.e);
        }
        Y === 0 && d !== null && ue.unskip_effect(d);
      }
    }
    ie && Lt(!0), i(_);
  }), O = { effect: U, flags: t, items: o, pending: w, outrogroups: null, fallback: d };
  C = !1, K && (l = Z);
}
function Yr(e) {
  for (; e !== null && (e.f & 32) === 0; )
    e = e.next;
  return e;
}
function mo(e, t, r, n, a) {
  var s = (n & Fs) !== 0, l = t.length, o = e.items, f = Yr(e.effect.first), u, d = null, _, w = [], C = [], F, z, p, U;
  if (s)
    for (U = 0; U < l; U += 1)
      F = t[U], z = a(F, U), p = /** @type {EachItem} */
      o.get(z).e, (p.f & 33554432) === 0 && (p.nodes?.a?.measure(), (_ ??= /* @__PURE__ */ new Set()).add(p));
  for (U = 0; U < l; U += 1) {
    if (F = t[U], z = a(F, U), p = /** @type {EachItem} */
    o.get(z).e, e.outrogroups !== null)
      for (const qe of e.outrogroups)
        qe.pending.delete(p), qe.done.delete(p);
    if ((p.f & 8192) !== 0 && (xn(p), s && (p.nodes?.a?.unfix(), (_ ??= /* @__PURE__ */ new Set()).delete(p))), (p.f & 33554432) !== 0)
      if (p.f ^= 33554432, p === f)
        Ur(p, null, r);
      else {
        var O = d ? d.next : f;
        p === e.effect.last && (e.effect.last = p.prev), p.prev && (p.prev.next = p.next), p.next && (p.next.prev = p.prev), Dt(e, d, p), Dt(e, p, O), Ur(p, O, r), d = p, w = [], C = [], f = Yr(d.next);
        continue;
      }
    if (p !== f) {
      if (u !== void 0 && u.has(p)) {
        if (w.length < C.length) {
          var B = C[0], Y;
          d = B.prev;
          var ie = w[0], Ze = w[w.length - 1];
          for (Y = 0; Y < w.length; Y += 1)
            Ur(w[Y], B, r);
          for (Y = 0; Y < C.length; Y += 1)
            u.delete(C[Y]);
          Dt(e, ie.prev, Ze.next), Dt(e, d, ie), Dt(e, Ze, B), f = B, d = Ze, U -= 1, w = [], C = [];
        } else
          u.delete(p), Ur(p, f, r), Dt(e, p.prev, p.next), Dt(e, p, d === null ? e.effect.first : d.next), Dt(e, d, p), d = p;
        continue;
      }
      for (w = [], C = []; f !== null && f !== p; )
        (u ??= /* @__PURE__ */ new Set()).add(f), C.push(f), f = Yr(f.next);
      if (f === null)
        continue;
    }
    (p.f & 33554432) === 0 && w.push(p), d = p, f = Yr(p.next);
  }
  if (e.outrogroups !== null) {
    for (const qe of e.outrogroups)
      qe.pending.size === 0 && (_a(e, Nn(qe.done)), e.outrogroups?.delete(qe));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (f !== null || u !== void 0) {
    var ve = [];
    if (u !== void 0)
      for (p of u)
        (p.f & 8192) === 0 && ve.push(p);
    for (; f !== null; )
      (f.f & 8192) === 0 && f !== e.fallback && ve.push(f), f = Yr(f.next);
    var ue = ve.length;
    if (ue > 0) {
      var $e = (n & ci) !== 0 && l === 0 ? r : null;
      if (s) {
        for (U = 0; U < ue; U += 1) {
          var Ne = ve[U].nodes?.a;
          Ne?.measure(), Ne?.capture_size();
        }
        for (U = 0; U < ue; U += 1) ve[U].nodes?.a?.set_position();
        for (U = 0; U < ue; U += 1) ve[U].nodes?.a?.set_transform();
      }
      go(e, ve, $e);
    }
  }
  s && An(() => {
    if (_ !== void 0)
      for (p of _)
        p.nodes?.a?.apply();
  });
}
function bo(e, t, r, n, a, s, l, o) {
  var f = (l & As) !== 0 ? (l & Os) === 0 ? /* @__PURE__ */ Ci(r, !1, !1) : En(r) : null, u = (l & Ss) !== 0 ? En(a) : null;
  return {
    v: f,
    i: u,
    e: or(() => (s(t, f ?? r, u ?? a, o), () => {
      e.delete(n);
    }))
  };
}
function Ur(e, t, r) {
  if (e.nodes)
    for (var n = e.nodes.start, a = e.nodes.end, s = t && (t.f & 33554432) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : r; n !== null; ) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Ht(n)
      );
      if (dr(s, n), n === a)
        return;
      n = l;
    }
}
function Dt(e, t, r) {
  t === null ? e.effect.first = r : t.next = r, r === null ? e.effect.last = t : r.prev = t;
}
function Hr(e, t, r, n, a, s) {
  var l = (
    /** @type {any} */
    e[ta]
  );
  if (K || l !== r || l === void 0 || // for edge case of `class={undefined}`
  // custom renderers only deal in attributes, so rather than toggling individual classes
  // (which would mean editing the `class` attribute), always set the whole thing
  Ea) {
    var o = ho(r, n, s);
    (!K || o !== $n(e, "class")) && (o == null ? Mn(e, "class") : e.className = o), e[ta] = r;
  } else if (s && a !== s)
    for (var f in s) {
      var u = !!s[f];
      (a == null || u !== !!a[f]) && Jl(
        /** @type {HTMLElement} */
        e,
        f,
        u
      );
    }
  return s;
}
function qn(e, t = {}, r, n) {
  for (var a in r) {
    var s = r[a];
    t[a] !== s && (r[a] == null ? jl(
      /** @type {HTMLElement} */
      e,
      a
    ) : Wl(
      /** @type {HTMLElement} */
      e,
      a,
      s,
      n
    ));
  }
}
function ti(e, t, r, n) {
  var a = (
    /** @type {any} */
    e[ra]
  );
  if (K || a !== t || Ea) {
    var s = po(t, n);
    (!K || s !== $n(e, "style")) && (s == null ? Mn(e, "style") : Zl(
      /** @type {HTMLElement} */
      e,
      s
    )), e[ra] = t;
  } else n && (Array.isArray(n) ? (qn(e, r?.[0], n[0]), qn(e, r?.[1], n[1], "important")) : qn(e, r, n));
  return n;
}
function wo(e, t) {
  t ? da(e, "selected") || ns(e, "selected", "") : Mn(e, "selected");
}
function xo(e, t) {
  var r = e.__defaultValue, n = e.multiple, a = n ? r ?? [] : null;
  if (!(n && !kn(a))) {
    e.selectedIndex;
    for (var s of e.options) {
      var l = Or(s);
      wo(
        s,
        n ? (
          /** @type {any[]} */
          a.includes(l)
        ) : Ji(l, r)
      );
    }
  }
}
function cs(e, t, r = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!kn(t))
      return Ms();
    for (var n of e.options)
      n.selected = t.includes(Or(n));
    return;
  }
  for (n of e.options) {
    var a = Or(n);
    if (Ji(a, t)) {
      n.selected = !0;
      return;
    }
  }
  (!r || t !== void 0) && (e.selectedIndex = -1);
}
function To(e) {
  var t = new MutationObserver((r) => {
    r.every(Ro) || ("__defaultValue" in e && xo(e), "__value" in e && cs(e, e.__value));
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
  }), xl(() => {
    t.disconnect();
  });
}
function yo(e, t, r = t) {
  var n = /* @__PURE__ */ new WeakSet(), a = !0;
  Mi(e, "change", (s) => {
    var l = s ? "[selected]" : ":checked", o;
    if (e.multiple)
      o = [].map.call(e.querySelectorAll(l), Or);
    else {
      var f = e.querySelector(l) ?? // will fall back to first non-disabled option if no option is selected
      e.querySelector("option:not([disabled])");
      o = f && Or(f);
    }
    r(o), e.__value = o, ce !== null && n.add(ce);
  }), Di(() => {
    var s = t();
    if (!(e === document.activeElement && n.has(
      /** @type {Batch} */
      je
    ))) {
      if (cs(e, s, a), a && s === void 0) {
        var l = e.querySelector(":checked");
        l !== null && (s = Or(l), r(s));
      }
      e.__value = s, a = !1;
    }
  });
}
function Or(e) {
  return "__value" in e ? e.__value : e.value;
}
function Ro(e) {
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
const Co = /* @__PURE__ */ Symbol("is custom element"), ko = /* @__PURE__ */ Symbol("is html"), No = Ds ? "link" : "LINK";
function ri(e) {
  if (K) {
    var t = !1, r = () => {
      if (!t) {
        if (t = !0, da(e, "value")) {
          var n = e.value;
          pt(e, "value", null), e.value = n;
        }
        if (da(e, "checked")) {
          var a = e.checked;
          pt(e, "checked", null), e.checked = a;
        }
      }
    };
    e[Gr] = r, An(r), $i();
  }
}
function pt(e, t, r, n) {
  var a = Do(e);
  if (!(K && (a[t] = $n(e, t), t === "src" || t === "srcset" || t === "href" && Fa(e) === No))) {
    var s = a[t];
    s !== (a[t] = r) && (r == null ? Mn(e, t) : typeof r != "string" && Ao(e).has(t) ? e[t] = r : K && (typeof r == "number" || typeof r == "boolean") && s === String(r) || ns(e, t, r));
  }
}
function Do(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[vi] ??= {
      [Co]: Fa(e).includes("-"),
      [ko]: e.namespaceURI === Is
    }
  );
}
var ni = /* @__PURE__ */ new Map();
function Ao(e) {
  var t = $n(e, "is"), r = t || Fa(e), n = ni.get(r);
  if (n) return n;
  n = /* @__PURE__ */ new Set(), (!customElements || !(t || r.includes("-")) || customElements.get(t || r.toLowerCase())) && ni.set(r, n);
  for (var a, s = e, l = Element.prototype; l !== s; ) {
    a = Bs(s);
    for (var o in a)
      a[o].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      o !== "innerHTML" && o !== "textContent" && o !== "innerText" && n.add(o);
    s = Ei(s);
  }
  return n;
}
function ai(e, t, r = t) {
  var n = /* @__PURE__ */ new WeakSet();
  Mi(e, "input", async (a) => {
    var s = a ? e.defaultValue : e.value;
    if (s = Kn(e) ? Wn(s) : s, r(s), ce !== null && n.add(ce), await Pl(), s !== (s = t())) {
      var l = e.selectionStart, o = e.selectionEnd, f = e.value.length;
      if (e.value = s ?? "", o !== null) {
        var u = e.value.length;
        l === o && o === f && u > f ? (e.selectionStart = u, e.selectionEnd = u) : (e.selectionStart = l, e.selectionEnd = Math.min(o, u));
      }
    }
  }), // If we are hydrating and the value has since changed,
  // then use the updated value from the input instead.
  (K && e.defaultValue !== e.value || // If defaultValue is set, then value == defaultValue
  // TODO Svelte 6: remove input.value check and set to empty string?
  Sa(t) == null && e.value) && (r(Kn(e) ? Wn(e.value) : e.value), ce !== null && n.add(ce)), xa(() => {
    var a = t();
    e === document.activeElement && n.has(
      /** @type {Batch} */
      je
    ) || Kn(e) && a === Wn(e.value) || e.type === "date" && !a && !e.value || a !== e.value && (e.value = a ?? "");
  });
}
function Kn(e) {
  var t = e.type;
  return t === "number" || t === "range";
}
function Wn(e) {
  return e === "" ? null : +e;
}
function jn(e, t) {
  return e === t || e?.[Ar] === t;
}
function So(e = wa(), t, r, n) {
  var a = (
    /** @type {ComponentContext} */
    dt.r
  ), s = (
    /** @type {Effect} */
    se
  );
  return Di(() => {
    var l, o;
    return xa(() => {
      l = o, o = [], Sa(() => {
        jn(r(...o), e) || (t(e, ...o), l && jn(r(...l), e) && t(null, ...l));
      });
    }), () => {
      let f = s;
      for (; f !== a && f.parent !== null && f.parent.f & 33554432; )
        f = f.parent;
      const u = () => {
        o && jn(r(...o), e) && t(null, ...o);
      }, d = f.teardown;
      f.teardown = () => {
        u(), d?.();
      };
    };
  }), e;
}
function sr(e, t, r, n) {
  var a = (
    /** @type {V} */
    n
  ), s = !0, l = () => (s && (s = !1, a = /** @type {V} */
  n), a), o;
  o = /** @type {V} */
  e[t], o === void 0 && n !== void 0 && (o = l());
  var f;
  f = () => {
    var _ = (
      /** @type {V} */
      e[t]
    );
    return _ === void 0 ? l() : (s = !0, _);
  };
  var u = /* @__PURE__ */ Sn(f), d = (
    /** @type {Effect} */
    se
  );
  return (
    /** @type {() => V} */
    (function(_, w) {
      if (arguments.length > 0) {
        const C = w ? i(u) : _;
        return k(u, C), a !== void 0 && (a = C), _;
      }
      return (d.f & 16384) !== 0 ? u.v : i(u);
    })
  );
}
function Fo(e) {
  return new Oo(e);
}
class Oo {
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
    var r = /* @__PURE__ */ new Map(), n = (l, o) => {
      var f = /* @__PURE__ */ Ci(o, !1, !1);
      return r.set(l, f), f;
    };
    const a = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(l, o) {
          return i(r.get(o) ?? n(o, Reflect.get(l, o)));
        },
        has(l, o) {
          return o === Ns ? !0 : (i(r.get(o) ?? n(o, Reflect.get(l, o))), Reflect.has(l, o));
        },
        set(l, o, f) {
          return k(r.get(o) ?? n(o, f), f), Reflect.set(l, o, f);
        }
      }
    ), s = {
      target: t.target,
      anchor: t.anchor,
      props: a,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    };
    this.#r = t.hydrate ? fo(t.component, s) : fs(t.component, s), (!t?.props?.$$host || t.sync === !1) && Bt(), this.#e = a.$$events;
    for (const l of Object.keys(this.#r))
      l === "$set" || l === "$destroy" || l === "$on" || Zr(this, l, {
        get() {
          return this.#r[l];
        },
        /** @param {any} value */
        set(o) {
          this.#r[l] = o;
        },
        enumerable: !0
      });
    this.#r.$set = /** @param {Record<string, any>} next */
    (l) => {
      Object.assign(a, l);
    }, this.#r.$destroy = () => {
      co(this.#r);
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
    const n = (...a) => r.call(this, ...a);
    return this.#e[t].push(n), () => {
      this.#e[t] = this.#e[t].filter(
        /** @param {any} fn */
        (a) => a !== n
      );
    };
  }
  $destroy() {
    this.#r.$destroy();
  }
}
let _s;
typeof HTMLElement == "function" && (_s = class extends HTMLElement {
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
      let t = function(a) {
        return (s) => {
          const l = rs("slot");
          a !== "default" && (l.name = a), c(s, l);
        };
      };
      var e = t;
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const r = {}, n = Io(this);
      for (const a of this.$$s)
        a in n && (a === "default" && !this.$$d.children ? (this.$$d.children = t(a), r.default = !0) : r[a] = t(a));
      for (const a of this.attributes) {
        const s = this.$$g_p(a.name);
        s in this.$$d || (this.$$d[s] = cn(s, a.value, this.$$p_d, "toProp"));
      }
      for (const a in this.$$p_d)
        !(a in this.$$d) && this[a] !== void 0 && (this.$$d[a] = this[a], delete this[a]);
      this.$$c = Fo({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: r,
          $$host: this
        }
      }), this.$$me = Tl(() => {
        xa(() => {
          this.$$r = !0;
          for (const a of hn(this.$$c)) {
            if (!this.$$p_d[a]?.reflect) continue;
            this.$$d[a] = this.$$c[a];
            const s = cn(
              a,
              this.$$d[a],
              this.$$p_d,
              "toAttribute"
            );
            s == null ? this.removeAttribute(this.$$p_d[a].attribute || a) : this.setAttribute(this.$$p_d[a].attribute || a, s);
          }
          this.$$r = !1;
        });
      });
      for (const a in this.$$l)
        for (const s of this.$$l[a]) {
          const l = this.$$c.$on(a, s);
          this.$$l_u.set(s, l);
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
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = cn(e, r, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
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
    return hn(this.$$p_d).find(
      (t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e
    ) || e;
  }
});
function cn(e, t, r, n) {
  const a = r[e]?.type;
  if (t = a === "Boolean" && typeof t != "boolean" ? t != null : t, !n || !r[e])
    return t;
  if (n === "toAttribute")
    switch (a) {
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
    switch (a) {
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
function Io(e) {
  const t = {};
  return e.childNodes.forEach((r) => {
    t[
      /** @type {Element} node */
      r.slot || "default"
    ] = !0;
  }), t;
}
function hs(e, t, r, n, a, s) {
  let l = class extends _s {
    constructor() {
      super(e, r, a), this.$$p_d = t;
    }
    static get observedAttributes() {
      return hn(t).map(
        (o) => (t[o].attribute || o).toLowerCase()
      );
    }
  };
  return hn(t).forEach((o) => {
    Zr(l.prototype, o, {
      get() {
        return this.$$c && o in this.$$c ? this.$$c[o] : this.$$d[o];
      },
      set(f) {
        f = cn(o, f, t), this.$$d[o] = f;
        var u = this.$$c;
        if (u) {
          var d = ar(u, o)?.get;
          d ? u[o] = f : u.$set({ [o]: f });
        }
      }
    });
  }), n.forEach((o) => {
    Zr(l.prototype, o, {
      get() {
        return this.$$c?.[o];
      }
    });
  }), s && (l = s(l)), e.element = /** @type {any} */
  l, l;
}
class mr extends Error {
  status;
  retryAfterMs;
  constructor(t, r, n) {
    super(r), this.status = t, this.retryAfterMs = n;
  }
}
const $o = "nexos-unauthorized";
function Mo(e, t = Date.now()) {
  if (!e) return;
  const r = e.trim();
  if (/^\d+$/.test(r)) return Number(r) * 1e3;
  const n = Date.parse(r);
  return Number.isNaN(n) ? void 0 : Math.max(0, n - t);
}
function Po(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) + (/[.!?]$/.test(e) ? "" : ".") : "";
}
const Lo = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;
async function Mt(e, t, r) {
  if (!Lo.test(e) || !t.startsWith("/"))
    throw new mr(0, "Die Adresse der Schnittstelle ist ungültig.");
  let n;
  try {
    n = await fetch(e + t, { method: "GET", credentials: "same-origin", signal: r });
  } catch (s) {
    throw r?.aborted ? s : new mr(0, "Keine Verbindung zum Server.");
  }
  let a = null;
  try {
    a = await n.json();
  } catch {
  }
  if (!n.ok) {
    const s = n.status === 401 ? "Die Sitzung ist abgelaufen. Bitte neu anmelden." : n.status === 429 ? "Zu viele Anfragen. Die Werte werden gleich erneut geladen." : typeof a?.error == "string" && a.error ? a.error : `Fehler ${n.status}`, l = n.status === 429 ? Mo(n.headers.get("Retry-After")) : void 0;
    throw new mr(n.status, Po(s), l);
  }
  return a;
}
const ps = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
function cr(e) {
  if (e == null || !Number.isFinite(e) || e < 0) return "–";
  const t = ["B", "KiB", "MiB", "GiB", "TiB"];
  let r = e, n = 0;
  for (; r >= 1024 && n < t.length - 1; )
    r /= 1024, n++;
  return `${n === 0 ? String(Math.round(r)) : ps.format(r)} ${t[n]}`;
}
function Zn(e) {
  return e == null || !Number.isFinite(e) ? "–" : `${ps.format(e)} %`;
}
function _n(e) {
  if (!e) return "–";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
}
function gs(e) {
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
function Es(e) {
  return e.publicPort ? `${e.ip ? e.ip + ":" : ""}${e.publicPort} → ${e.privatePort}/${e.type}` : `${e.privatePort}/${e.type}`;
}
const Bo = "***";
function Vo(e) {
  const t = e.indexOf("="), r = t < 0 ? e : e.slice(0, t), n = t < 0 ? "" : e.slice(t + 1);
  return { name: r, value: n, secret: n === Bo };
}
function ii(e) {
  return e == null || !Number.isFinite(e) ? 0 : Math.max(0, Math.min(100, e));
}
function Yo(e) {
  const t = e.split("@")[0].split("/").pop()?.split(":")[0] || "";
  return ["nginx", "httpd", "caddy", "traefik"].includes(t) ? "web" : ["redis", "postgres", "mysql", "mariadb", "mongo"].includes(t) ? "database" : ["jellyfin", "plex", "emby"].includes(t) ? "media" : "box";
}
function zo(e, t, r) {
  const n = (e ?? []).filter((f) => f.type === "tcp" && f.publicPort && Number.isInteger(f.publicPort) && f.publicPort > 0 && f.publicPort <= 65535), a = /^(https?):([1-9][0-9]{0,4})$/.exec(t || "");
  if (t && !a) return;
  const s = a ? n.find((f) => f.publicPort === Number(a[2])) : [443, 80, 8443, 8080, 3e3, 8096].map((f) => n.find((u) => u.privatePort === f)).find(Boolean);
  if (!s) return;
  const l = a?.[1] ?? ([443, 8443].includes(s.privatePort) ? "https" : "http"), o = s.ip === "127.0.0.1" || s.ip === "::1";
  if (!(!o && !["0.0.0.0", "::", r].includes(s.ip || "")))
    return { local: o, url: l + "://" + (o ? "127.0.0.1" : r) + ":" + s.publicPort + "/" };
}
const Uo = () => ({
  setTimeout: (e, t) => globalThis.setTimeout(e, t),
  clearTimeout: (e) => globalThis.clearTimeout(e),
  isHidden: () => document.hidden,
  onVisibility: (e) => (document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e))
});
function Ho(e) {
  const t = e?.status;
  return typeof t == "number" ? t : 0;
}
function Go(e) {
  const t = e?.retryAfterMs;
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? t : void 0;
}
function qo(e) {
  const t = e.deps;
  let r = !1, n = !1, a, s = null;
  const l = () => {
    a !== void 0 && t.clearTimeout(a), a = void 0;
  }, o = (w) => {
    l(), !(r || t.isHidden()) && (a = t.setTimeout(() => {
      a = void 0, u();
    }, w));
  }, f = (w) => {
    r = !0, l(), _(), e.onstop(w);
  }, u = async () => {
    if (r || n || t.isHidden()) return;
    n = !0, s = new AbortController();
    const w = s, C = t.setTimeout(() => w.abort(), e.timeoutMs);
    let F = e.intervalMs;
    try {
      await e.request(w.signal);
    } catch (z) {
      if (r) return;
      const p = Ho(z);
      if (p === 401 || p === 403) {
        e.onerror(z), f(p);
        return;
      }
      p === 429 && (F = Go(z) ?? e.intervalMs), e.onerror(z);
    } finally {
      t.clearTimeout(C), n = !1, s === w && (s = null);
    }
    o(F);
  }, d = () => {
    r || (t.isHidden() ? l() : !n && a === void 0 && u());
  }, _ = t.onVisibility(d);
  return u(), () => {
    r = !0, l(), s?.abort(), _();
  };
}
var Jn = /* @__PURE__ */ g('<p class="muted" role="status">Lädt …</p>'), si = /* @__PURE__ */ g('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), Ko = /* @__PURE__ */ g('<span class="badge warn">Ja, voller Zugriff auf den Server</span>'), Wo = /* @__PURE__ */ g('<div class="meters"><div><div class="row"><span>Prozessor</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div> <div><div class="row"><span>Arbeitsspeicher</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div></div> <dl class="kv"><dt>Netzwerk empfangen</dt><dd> </dd> <dt>Netzwerk gesendet</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl> <p class="muted small">Wird alle 5 Sekunden aktualisiert.</p>', 1), jo = /* @__PURE__ */ g('<p class="alert" role="alert"> </p>'), Zo = /* @__PURE__ */ g('<section class="panel"><h3>Auslastung</h3> <!></section>'), Jo = /* @__PURE__ */ g('<p class="muted">Keine Ports veröffentlicht.</p>'), Xo = /* @__PURE__ */ g('<li class="mono"> </li>'), li = /* @__PURE__ */ g('<ul class="list"></ul>'), Qo = /* @__PURE__ */ g('<p class="muted">Mit keinem Netzwerk verbunden.</p>'), eu = /* @__PURE__ */ g('<span class="mono muted"> </span>'), tu = /* @__PURE__ */ g("<li> <!></li>"), ru = /* @__PURE__ */ g('<p class="muted">Keine Einhängungen.</p>'), nu = /* @__PURE__ */ g('<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td></tr>'), au = /* @__PURE__ */ g('<div class="table-wrap"><table><thead><tr><th>Art</th><th>Quelle</th><th>Ziel im Container</th><th>Zugriff</th></tr></thead><tbody></tbody></table></div>'), iu = /* @__PURE__ */ g('<p class="muted">Keine Umgebungsvariablen gesetzt.</p>'), su = /* @__PURE__ */ g('<span class="badge muted">verborgen</span>'), lu = /* @__PURE__ */ g('<dt class="mono"> </dt> <dd class="mono"> <!></dd>', 1), ou = /* @__PURE__ */ g('<dl class="kv"></dl> <p class="muted small">Werte, die der Server als geheim erkennt, werden durch *** ersetzt.</p>', 1), uu = /* @__PURE__ */ g('<section class="panel"><h2 class="detail-title"> <span> </span></h2> <dl class="kv"><dt>Image</dt><dd> </dd> <dt>Kennung</dt><dd class="mono"> </dd> <dt>Erstellt</dt><dd> </dd> <dt>Neustart-Richtlinie</dt><dd> </dd> <dt>Netzwerkmodus</dt><dd> </dd> <dt>Privilegiert</dt><dd><!></dd></dl></section> <!> <section class="panel"><h3>Ports</h3> <!></section> <section class="panel"><h3>Netzwerke</h3> <!></section> <section class="panel"><h3>Einhängungen</h3> <!></section> <section class="panel"><h3>Grenzen</h3> <dl class="kv"><dt>Arbeitsspeicher</dt><dd> </dd> <dt>Prozessorkerne</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl></section> <section class="panel"><h3>Umgebungsvariablen</h3> <!></section>', 1), fu = /* @__PURE__ */ g('<p class="muted small">Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>'), du = /* @__PURE__ */ g('<p class="muted">Das Protokoll ist leer.</p>'), vu = /* @__PURE__ */ g('<pre class="log" tabindex="0" aria-label="Protokoll des Containers"> </pre>'), cu = /* @__PURE__ */ g("<!> <!>", 1), _u = /* @__PURE__ */ g('<div class="bar start"><button class="btn" type="button">← Zurück zur Liste</button> <button class="btn" type="button">Aktualisieren</button></div> <!> <!> <section class="panel"><div class="row"><h3>Protokoll</h3> <label class="tail">Letzte Zeilen <select><option>100</option><option>200</option><option>500</option><option>1000</option></select></label></div> <!></section>', 1);
function ms(e, t) {
  ma(t, !0);
  let r = sr(t, "apiBase"), n = sr(t, "id"), a = sr(t, "onback"), s = sr(t, "onunauthorized", 7, () => {
  }), l = /* @__PURE__ */ H(null), o = /* @__PURE__ */ H("loading"), f = /* @__PURE__ */ H(""), u = /* @__PURE__ */ H(0), d = /* @__PURE__ */ H(null), _ = /* @__PURE__ */ H(""), w = /* @__PURE__ */ H(200), C = /* @__PURE__ */ H(null), F = /* @__PURE__ */ H("loading"), z = /* @__PURE__ */ H(""), p = /* @__PURE__ */ H(0), U = /* @__PURE__ */ H(void 0);
  pr(() => {
    i(U)?.focus();
  });
  const O = (L, le) => (L instanceof mr && L.status === 401 && s()(), L instanceof mr ? L.message : le);
  pr(() => {
    const L = r(), le = n();
    i(u);
    const De = new AbortController();
    return k(o, "loading"), k(f, ""), Mt(L, `/containers/${encodeURIComponent(le)}`, De.signal).then((ge) => {
      k(l, ge, !0), k(o, "ready");
    }).catch((ge) => {
      De.signal.aborted || (k(f, O(ge, "Der Container konnte nicht geladen werden."), !0), k(o, "error"));
    }), () => De.abort();
  }), pr(() => {
    const L = r(), le = n();
    if (!(i(l)?.state === "running")) {
      k(d, null), k(_, "");
      return;
    }
    return qo({
      intervalMs: 5e3,
      timeoutMs: 4e3,
      deps: Uo(),
      request: async (ge) => {
        k(d, await Mt(L, `/containers/${encodeURIComponent(le)}/stats`, ge), !0), k(_, "");
      },
      onerror: (ge) => {
        k(_, O(ge, "Die Auslastung konnte nicht geladen werden."), !0);
      },
      onstop: () => {
      }
    });
  }), pr(() => {
    const L = r(), le = n(), De = i(w);
    i(p);
    const ge = new AbortController();
    return k(F, "loading"), k(z, ""), Mt(L, `/containers/${encodeURIComponent(le)}/logs?tail=${De}`, ge.signal).then((rt) => {
      k(C, rt, !0), k(F, "ready");
    }).catch((rt) => {
      ge.signal.aborted || (k(z, O(rt, "Das Protokoll konnte nicht geladen werden."), !0), k(F, "error"));
    }), () => ge.abort();
  });
  const B = /* @__PURE__ */ Ge(() => i(l) ? gs(i(l).state) : null), Y = /* @__PURE__ */ Ge(() => (i(l)?.env ?? []).map(Vo)), ie = (L, le) => !L || L <= 0 ? "unbegrenzt" : le(L);
  var Ze = {
    get apiBase() {
      return r();
    },
    set apiBase(L) {
      r(L), Bt();
    },
    get id() {
      return n();
    },
    set id(L) {
      n(L), Bt();
    },
    get onback() {
      return a();
    },
    set onback(L) {
      a(L), Bt();
    },
    get onunauthorized() {
      return s();
    },
    set onunauthorized(L = () => {
    }) {
      s(L), Bt();
    }
  }, ve = _u(), ue = ke(ve), $e = m(ue);
  So($e, (L) => k(U, L), () => i(U));
  var Ne = v($e, 2);
  h(ue);
  var qe = v(ue, 2);
  {
    var Ie = (L) => {
      var le = Jn();
      c(L, le);
    }, Pe = (L) => {
      var le = si(), De = m(le), ge = b(De, !0), rt = v(De, 2);
      h(le), $(() => E(ge, i(f))), Ce("click", rt, () => Zt(u)), c(L, le);
    };
    V(qe, (L) => {
      i(o) === "loading" && !i(l) ? L(Ie) : i(o) === "error" && L(Pe, 1);
    });
  }
  var Le = v(qe, 2);
  {
    var Rt = (L) => {
      var le = uu(), De = ke(le), ge = m(De), rt = m(ge), yr = v(rt), Br = b(yr, !0);
      h(ge);
      var Rr = v(ge, 2), x = v(m(Rr)), A = b(x, !0), I = v(x, 3), q = b(I, !0), R = v(I, 3), Ye = b(R, !0), Be = v(R, 3), nt = b(Be, !0), at = v(Be, 3), we = b(at, !0), Ee = v(at, 3), ze = m(Ee);
      {
        var Ve = (P) => {
          var S = Ko();
          c(P, S);
        }, it = (P) => {
          var S = us("Nein");
          c(P, S);
        };
        V(ze, (P) => {
          i(l).privileged ? P(Ve) : P(it, -1);
        });
      }
      h(Ee), h(Rr), h(De);
      var ct = v(De, 2);
      {
        var W = (P) => {
          var S = Zo(), ne = v(m(S), 2);
          {
            var ye = (y) => {
              var te = Wo(), de = ke(te), Re = m(de), He = m(Re), re = v(m(He)), ae = b(re, !0);
              h(He);
              var be = v(He, 2), Qe = m(be);
              let Ct;
              h(be), h(Re);
              var It = v(Re, 2), $t = m(It), Cr = v(m($t)), ot = b(Cr);
              h($t);
              var he = v($t, 2), ut = m(he);
              let ht;
              h(he), h(It), h(de);
              var rr = v(de, 2), kr = v(m(rr)), Pn = b(kr, !0), on = v(kr, 3), wt = b(on, !0), kt = v(on, 3), Wt = b(kt, !0);
              h(rr), Nt(2), $(
                (Ln, bs, ws, xs, Ts, ys, Rs, Cs, ks) => {
                  E(ae, Ln), pt(be, "aria-label", bs), Ct = ti(Qe, "", Ct, { width: ws }), E(ot, `${xs ?? ""}${Ts ?? ""}`), pt(he, "aria-label", ys), ht = ti(ut, "", ht, { width: Rs }), E(Pn, Cs), E(wt, ks), E(Wt, i(d).pids);
                },
                [
                  () => Zn(i(d).cpuPercent),
                  () => "Prozessor " + Zn(i(d).cpuPercent),
                  () => ii(i(d).cpuPercent) + "%",
                  () => cr(i(d).memoryBytes),
                  () => i(d).memoryLimitBytes > 0 ? " von " + cr(i(d).memoryLimitBytes) : "",
                  () => "Arbeitsspeicher " + Zn(i(d).memoryPercent),
                  () => ii(i(d).memoryPercent) + "%",
                  () => cr(i(d).networkRxBytes),
                  () => cr(i(d).networkTxBytes)
                ]
              ), c(y, te);
            }, Se = (y) => {
              var te = jo(), de = b(te, !0);
              $(() => E(de, i(_))), c(y, te);
            }, T = (y) => {
              var te = Jn();
              c(y, te);
            };
            V(ne, (y) => {
              i(d) ? y(ye) : i(_) ? y(Se, 1) : y(T, -1);
            });
          }
          h(S), c(P, S);
        };
        V(ct, (P) => {
          i(l).state === "running" && P(W);
        });
      }
      var D = v(ct, 2), N = v(m(D), 2);
      {
        var j = (P) => {
          var S = Jo();
          c(P, S);
        }, fe = (P) => {
          var S = li();
          tt(S, 21, () => i(l).ports ?? [], Jt, (ne, ye) => {
            var Se = Xo(), T = b(Se, !0);
            $((y) => E(T, y), [() => Es(i(ye))]), c(ne, Se);
          }), h(S), c(P, S);
        };
        V(N, (P) => {
          (i(l).ports ?? []).length === 0 ? P(j) : P(fe, -1);
        });
      }
      h(D);
      var G = v(D, 2), J = v(m(G), 2);
      {
        var xe = (P) => {
          var S = Qo();
          c(P, S);
        }, Te = (P) => {
          var S = li();
          tt(S, 21, () => i(l).networks ?? [], Jt, (ne, ye) => {
            var Se = tu(), T = m(Se, !0), y = v(T);
            {
              var te = (de) => {
                var Re = eu(), He = b(Re);
                $(() => E(He, `(${i(ye).ip ?? ""})`)), c(de, Re);
              };
              V(y, (de) => {
                i(ye).ip && de(te);
              });
            }
            h(Se), $(() => E(T, i(ye).name)), c(ne, Se);
          }), h(S), c(P, S);
        };
        V(J, (P) => {
          (i(l).networks ?? []).length === 0 ? P(xe) : P(Te, -1);
        });
      }
      h(G);
      var oe = v(G, 2), X = v(m(oe), 2);
      {
        var M = (P) => {
          var S = ru();
          c(P, S);
        }, Q = (P) => {
          var S = au(), ne = m(S), ye = v(m(ne));
          tt(ye, 21, () => i(l).mounts ?? [], Jt, (Se, T) => {
            var y = nu(), te = m(y), de = b(te, !0), Re = v(te), He = b(Re, !0), re = v(Re), ae = b(re, !0), be = v(re), Qe = b(be, !0);
            h(y), $(() => {
              E(de, i(T).type), E(He, i(T).name || i(T).source), E(ae, i(T).destination), E(Qe, i(T).rw ? "Lesen und Schreiben" : "Nur lesen");
            }), c(Se, y);
          }), h(ye), h(ne), h(S), c(P, S);
        };
        V(X, (P) => {
          (i(l).mounts ?? []).length === 0 ? P(M) : P(Q, -1);
        });
      }
      h(oe);
      var me = v(oe, 2), Je = v(m(me), 2), st = v(m(Je)), Xe = b(st, !0), lt = v(st, 3), Ke = b(lt, !0), _t = v(lt, 3), Me = b(_t, !0);
      h(Je), h(me);
      var Ae = v(me, 2), Ue = v(m(Ae), 2);
      {
        var We = (P) => {
          var S = iu();
          c(P, S);
        }, Kt = (P) => {
          var S = ou(), ne = ke(S);
          tt(ne, 21, () => i(Y), Jt, (ye, Se) => {
            var T = lu(), y = ke(T), te = b(y, !0), de = v(y, 2), Re = m(de, !0), He = v(Re);
            {
              var re = (ae) => {
                var be = su();
                c(ae, be);
              };
              V(He, (ae) => {
                i(Se).secret && ae(re);
              });
            }
            h(de), $(() => {
              E(te, i(Se).name), E(Re, i(Se).value);
            }), c(ye, T);
          }), h(ne), Nt(2), c(P, S);
        };
        V(Ue, (P) => {
          i(Y).length === 0 ? P(We) : P(Kt, -1);
        });
      }
      h(Ae), $(
        (P, S, ne, ye) => {
          E(rt, `${i(l).name ?? ""} `), Hr(yr, 1, `badge ${i(B).tone ?? ""}`), E(Br, i(B).label), E(A, i(l).image), E(q, i(l).id), E(Ye, P), E(nt, i(l).restartPolicy || "keine"), E(we, i(l).networkMode || "–"), E(Xe, S), E(Ke, ne), E(Me, ye);
        },
        [
          () => _n(i(l).created),
          () => ie(i(l).limits?.memoryBytes, cr),
          () => ie(i(l).limits?.cpus, (P) => String(P).replace(".", ",")),
          () => ie(i(l).limits?.pidsLimit, String)
        ]
      ), c(L, le);
    };
    V(Le, (L) => {
      i(l) && i(B) && L(Rt);
    });
  }
  var vt = v(Le, 2), pe = m(vt), Ot = v(m(pe), 2), bt = v(m(Ot)), wr = m(bt);
  wr.value = wr.__value = 100;
  var qt = v(wr);
  qt.value = qt.__value = 200;
  var tr = v(qt);
  tr.value = tr.__value = 500;
  var xr = v(tr);
  xr.value = xr.__value = 1e3, h(bt), To(bt), h(Ot), h(pe);
  var Pr = v(pe, 2);
  {
    var Lr = (L) => {
      var le = Jn();
      c(L, le);
    }, ln = (L) => {
      var le = si(), De = m(le), ge = b(De, !0), rt = v(De, 2);
      h(le), $(() => E(ge, i(z))), Ce("click", rt, () => Zt(p)), c(L, le);
    }, Tr = (L) => {
      var le = cu(), De = ke(le);
      {
        var ge = (x) => {
          var A = fu();
          c(x, A);
        };
        V(De, (x) => {
          i(C).truncated && x(ge);
        });
      }
      var rt = v(De, 2);
      {
        var yr = (x) => {
          var A = du();
          c(x, A);
        }, Br = /* @__PURE__ */ Ge(() => i(C).text.trim() === ""), Rr = (x) => {
          var A = vu(), I = b(A, !0);
          $(() => E(I, i(C).text)), c(x, A);
        };
        V(rt, (x) => {
          i(Br) ? x(yr) : x(Rr, -1);
        });
      }
      c(L, le);
    };
    V(Pr, (L) => {
      i(F) === "loading" && !i(C) ? L(Lr) : i(F) === "error" ? L(ln, 1) : i(C) && L(Tr, 2);
    });
  }
  return h(vt), Ce("click", $e, function(...L) {
    a()?.apply(this, L);
  }), Ce("click", Ne, () => {
    Zt(u), Zt(p);
  }), yo(bt, () => i(w), (L) => k(w, L)), c(e, ve), ba(Ze);
}
ls(["click"]);
hs(ms, { apiBase: {}, id: {}, onback: {}, onunauthorized: {} }, [], [], { mode: "open" });
var hu = /* @__PURE__ */ er('<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v5l4 2"></path>'), pu = /* @__PURE__ */ er('<path d="M12 2 21 7v10l-9 5-9-5V7zM8.5 16V8l7 8V8"></path>'), gu = /* @__PURE__ */ er('<path d="M4 21 16 7M7 17l-1-6 7-8q7-3 7 4l-3 5h-4l1 2-4 3z"></path>'), Eu = /* @__PURE__ */ er('<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"></path>'), mu = /* @__PURE__ */ er('<path d="M9 14c-3 3-6 0-7-7C1 1 7 2 12 4 17 2 23 1 22 7c-1 6-3 10-7 7M9 9v9c0 5 7 5 7-1h-3V9M6 9h1m10 0h1"></path>'), bu = /* @__PURE__ */ er('<circle cx="12" cy="12" r="10"></circle><ellipse cx="12" cy="12" rx="4" ry="10"></ellipse><path d="M2 12h20"></path>', 1), wu = /* @__PURE__ */ er('<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"></path>', 1), xu = /* @__PURE__ */ er('<circle cx="12" cy="12" r="10"></circle><path d="M10 7v10l7-5z"></path>', 1), Tu = /* @__PURE__ */ er('<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"></path>'), yu = /* @__PURE__ */ g('<div class="small mono"> </div>'), Ru = /* @__PURE__ */ g('<p class="small mono"> </p> <p class="small muted"> </p> <!>', 1), Cu = /* @__PURE__ */ g('<span class="mono muted"> </span>'), ku = /* @__PURE__ */ g('<span class="muted">Keine Ports</span>'), Nu = /* @__PURE__ */ g('<span class="badge">WebUI · nur auf dem Server</span>'), Du = /* @__PURE__ */ g('<a class="btn launch" target="_blank" rel="noopener noreferrer">WebUI öffnen ↗</a>'), Au = /* @__PURE__ */ g('<div class="controls"><!> <!></div>'), oi = /* @__PURE__ */ g('<div class="controls"><!></div>'), Su = /* @__PURE__ */ g('<button class="btn">Wiederherstellen</button> <button class="btn danger">Sicherung entfernen</button>', 1), Fu = /* @__PURE__ */ g('<button class="btn">Starten</button>'), Ou = /* @__PURE__ */ g('<button class="btn">Stoppen</button> <button class="btn">Neu starten</button>', 1), Iu = /* @__PURE__ */ g('<button class="btn danger">Entfernen</button>'), $u = /* @__PURE__ */ g('<!> <button class="btn">Bearbeiten</button> <!>', 1), Mu = /* @__PURE__ */ g('<span class="muted">In diesem Status sind keine Aktionen verfügbar.</span>'), Pu = /* @__PURE__ */ g('<p class="small muted">Extern verwaltet · nur Anzeige</p>'), Lu = /* @__PURE__ */ g('<p>Der Container und seine interne Schreibschicht werden endgültig entfernt. Images, Volumes und Host-Ordner bleiben erhalten.</p> <label>Zum Bestätigen den Namen eingeben<input autocomplete="off"/></label>', 1), Bu = /* @__PURE__ */ g('<label>Freier Containername<input maxlength="63"/></label>'), Xn = /* @__PURE__ */ g("<p> </p>"), Vu = /* @__PURE__ */ g("<!> <!> <p>Sichere gemeinsam genutzte App-Daten vor dem Wechsel.</p>", 1), Yu = /* @__PURE__ */ g('<div class="confirm"><strong> </strong> <!> <div class="controls"><button class="btn">Abbrechen</button> <button> </button></div></div>'), zu = /* @__PURE__ */ g('<section class="panel app-row"><div class="row"><div class="identity"><span class="symbol" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><!></svg></span> <div><button class="link" type="button"> </button> <div class="mono muted"> </div></div></div> <div><span> </span> <span class="muted"> </span></div></div> <!> <!> <!> <!></section>'), Uu = /* @__PURE__ */ g('<p class="muted"> </p>'), ui = /* @__PURE__ */ g('<span class="badge warn"> </span>'), Qn = /* @__PURE__ */ g('<p class="alert" role="alert"> </p>'), Hu = /* @__PURE__ */ g('<p class="muted">Keine von NexOS verwalteten Container vorhanden.</p>'), Gu = /* @__PURE__ */ g('<div class="row check-row"><strong> </strong><div class="controls"><!></div></div>'), qu = /* @__PURE__ */ g('<section class="panel" aria-label="Image-Updates"><div class="row"><div><h2>Image-Updates <!></h2> <span class="muted small"> </span></div> <button class="btn"> </button></div> <!> <!></section>'), Ku = /* @__PURE__ */ g('<span class="badge" role="status">Update läuft …</span>'), Wu = /* @__PURE__ */ g('<span class="badge" role="status">Prüfung läuft …</span>'), ju = /* @__PURE__ */ g('<span class="badge bad">Update fehlgeschlagen · siehe Aufträge</span>'), Zu = /* @__PURE__ */ g('<span class="badge">Noch nicht geprüft</span>'), Ju = /* @__PURE__ */ g('<span class="badge bad">Prüfung fehlgeschlagen</span><span class="muted"> </span>', 1), Xu = /* @__PURE__ */ g('<span class="badge ok">Aktuell</span>'), Qu = /* @__PURE__ */ g('<!> <!> <span class="muted small"> </span>', 1), ef = /* @__PURE__ */ g('<button class="btn launch">Update vorbereiten</button>'), tf = /* @__PURE__ */ g('<!> <button class="btn">Updates prüfen</button> <!>', 1), rf = /* @__PURE__ */ g('<p class="muted" role="status">Status wird geladen …</p>'), nf = /* @__PURE__ */ g('<dl class="kv"><dt>Dienst</dt> <dd role="status"><span> </span></dd> <dt>Engine-Version</dt><dd> </dd> <dt>Docker-Socket</dt><dd class="mono"> </dd> <dt>Plugin-Version</dt><dd> </dd></dl>'), af = /* @__PURE__ */ g('<section class="panel" aria-label="Docker-Status"><div class="bar"><h2>Docker-Engine</h2> <button class="btn" type="button"> </button></div> <!></section>'), sf = /* @__PURE__ */ g('<button type="button"> </button>'), lf = /* @__PURE__ */ g('<p class="muted" role="status">Lädt …</p>'), of = /* @__PURE__ */ g('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), uf = /* @__PURE__ */ g('<section class="cards" aria-label="Zusammenfassung"><div class="card"><span class="num"> </span><span>laufen</span></div> <div class="card"><span class="num"> </span><span>pausiert</span></div> <div class="card"><span class="num"> </span><span>beendet</span></div> <div class="card"><span class="num"> </span><span>Images</span></div></section> <!> <section class="panel"><h2>Docker auf diesem Server</h2> <dl class="kv"><dt>Name</dt><dd> </dd> <dt>Version</dt><dd> </dd> <dt>Speichertreiber</dt><dd> </dd> <dt>Datenverzeichnis</dt><dd class="mono"> </dd> <dt>Container gesamt</dt><dd> </dd></dl></section> <section class="panel"><h2>Container</h2> <p class="muted"> </p> <button class="btn" type="button">Alle Container anzeigen</button></section>', 1), ff = /* @__PURE__ */ g('<p class="badge ok" role="status"> </p>'), df = /* @__PURE__ */ g('<section class="panel"><h2>Frühere Containerstände</h2> <p class="muted">Die Sicherung enthält den alten Container. Eingebundene Ordner und Volumes werden gemeinsam genutzt. Änderungen an diesen Daten lassen sich hier nicht rückgängig machen.</p></section>'), vf = /* @__PURE__ */ g("<!> <!> <!> <!> <!>", 1), cf = /* @__PURE__ */ g('<p class="muted">Keine Images vorhanden.</p>'), fi = /* @__PURE__ */ g("<div> </div>"), _f = /* @__PURE__ */ g('<span class="muted">ohne Bezeichnung</span>'), hf = /* @__PURE__ */ g('<span class="badge ok">In Benutzung</span>'), pf = /* @__PURE__ */ g('<span class="badge muted">Ungenutzt</span>'), gf = /* @__PURE__ */ g('<tr><td><!><div class="mono muted"> </div></td><td> </td><td> </td><td><!></td></tr>'), Ef = /* @__PURE__ */ g('<div class="table-wrap"><table><thead><tr><th>Bezeichnung</th><th>Größe</th><th>Erstellt</th><th>Verwendung</th></tr></thead><tbody></tbody></table></div>'), ea = /* @__PURE__ */ g('<section class="panel"><!></section>'), mf = /* @__PURE__ */ g('<p class="muted">Keine Netzwerke vorhanden.</p>'), bf = /* @__PURE__ */ g('<span class="muted"> </span>'), wf = /* @__PURE__ */ g("<div> <!></div>"), xf = /* @__PURE__ */ g('<span class="muted">keine</span>'), Tf = /* @__PURE__ */ g('<tr><td> <div class="mono muted"> </div></td><td> </td><td class="mono"></td><td></td></tr>'), yf = /* @__PURE__ */ g('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Adressbereich</th><th>Container</th></tr></thead><tbody></tbody></table></div>'), Rf = /* @__PURE__ */ g('<p class="muted">Keine Volumes vorhanden.</p>'), Cf = /* @__PURE__ */ g('<tr><td class="mono"> </td><td> </td><td class="mono"> </td><td> </td><td> </td></tr>'), kf = /* @__PURE__ */ g('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Pfad auf dem Server</th><th>Größe</th><th>Erstellt</th></tr></thead><tbody></tbody></table></div>'), Nf = /* @__PURE__ */ g('<div class="bar"><div class="tabs" role="group" aria-label="Bereiche von Docker"></div> <button class="btn" type="button"> </button></div> <div class="content"><!></div>', 1);
function Df(e, t) {
  ma(t, !0);
  const r = (x) => {
    var A = vn(), I = ke(A);
    tt(
      I,
      17,
      () => i(Pe).filter((q) => !!q.backup == (i(ie) === "backups")),
      (q) => q.idFull || q.id,
      (q, R) => {
        const Ye = /* @__PURE__ */ Ge(() => gs(i(R).state)), Be = /* @__PURE__ */ Ge(() => i(R).state === "exited" || i(R).state === "created"), nt = /* @__PURE__ */ Ge(() => i(R).state === "running" && !i(R).backup ? zo(i(R).ports, i(R).webUI, location.hostname) : void 0), at = /* @__PURE__ */ Ge(() => Yo(i(R).image)), we = /* @__PURE__ */ Ge(() => i(R).image.split("@")[0].split("/").pop()?.split(":")[0]);
        var Ee = zu(), ze = m(Ee), Ve = m(ze), it = m(Ve), ct = m(it), W = m(ct);
        {
          var D = (T) => {
            var y = hu();
            c(T, y);
          }, N = (T) => {
            var y = pu();
            c(T, y);
          }, j = (T) => {
            var y = gu();
            c(T, y);
          }, fe = (T) => {
            var y = Eu();
            c(T, y);
          }, G = (T) => {
            var y = mu();
            c(T, y);
          }, J = (T) => {
            var y = bu();
            Nt(2), c(T, y);
          }, xe = (T) => {
            var y = wu();
            Nt(), c(T, y);
          }, Te = (T) => {
            var y = xu();
            Nt(), c(T, y);
          }, oe = (T) => {
            var y = Tu();
            c(T, y);
          };
          V(W, (T) => {
            i(R).backup ? T(D) : i(we) === "nginx" ? T(N, 1) : i(we) === "httpd" ? T(j, 2) : i(we) === "redis" ? T(fe, 3) : i(we) === "postgres" ? T(G, 4) : i(at) === "web" ? T(J, 5) : i(at) === "database" ? T(xe, 6) : i(at) === "media" ? T(Te, 7) : T(oe, -1);
          });
        }
        h(ct), h(it);
        var X = v(it, 2), M = m(X), Q = b(M, !0), me = v(M, 2), Je = b(me);
        h(X), h(Ve);
        var st = v(Ve, 2), Xe = m(st), lt = b(Xe, !0), Ke = v(Xe, 2), _t = b(Ke, !0);
        h(st), h(ze);
        var Me = v(ze, 2);
        {
          var Ae = (T) => {
            var y = Ru(), te = ke(y), de = b(te), Re = v(te, 2), He = b(Re, !0), re = v(Re, 2);
            tt(re, 17, () => i(R).mounts ?? [], Jt, (ae, be) => {
              var Qe = yu(), Ct = b(Qe);
              $(() => E(Ct, `${(i(be).name || i(be).source) ?? ""} → ${i(be).destination ?? ""}`)), c(ae, Qe);
            }), $(
              (ae) => {
                E(de, `${i(R).name ?? ""} · Container erstellt ${ae ?? ""}`), E(He, i(R).original ? "Ursprüngliche Neustartregel · " + i(R).originalPolicy : "Ältere Sicherung ohne ursprünglichen Namen und Neustartregel.");
              },
              [() => _n(i(R).created)]
            ), c(T, y);
          }, Ue = (T) => {
            var y = Au(), te = m(y);
            tt(
              te,
              17,
              () => i(R).ports ?? [],
              Jt,
              (re, ae) => {
                var be = Cu(), Qe = b(be, !0);
                $((Ct) => E(Qe, Ct), [() => Es(i(ae))]), c(re, be);
              },
              (re) => {
                var ae = ku();
                c(re, ae);
              }
            );
            var de = v(te, 2);
            {
              var Re = (re) => {
                var ae = Nu();
                $(() => pt(ae, "title", i(nt).url)), c(re, ae);
              }, He = (re) => {
                var ae = Du();
                $(() => pt(ae, "href", i(nt).url)), c(re, ae);
              };
              V(de, (re) => {
                i(nt)?.local ? re(Re) : i(nt) && re(He, 1);
              });
            }
            h(y), c(T, y);
          };
          V(Me, (T) => {
            i(R).backup ? T(Ae) : T(Ue, -1);
          });
        }
        var We = v(Me, 2);
        {
          var Kt = (T) => {
            var y = oi(), te = m(y);
            a(te, () => i(R)), h(y), c(T, y);
          };
          V(We, (T) => {
            l() && i(R).managed && !i(R).backup && T(Kt);
          });
        }
        var P = v(We, 2);
        {
          var S = (T) => {
            var y = oi(), te = m(y);
            {
              var de = (re) => {
                var ae = Su(), be = ke(ae), Qe = v(be, 2);
                $(() => {
                  be.disabled = i(pe), Qe.disabled = i(pe);
                }), Ce("click", be, () => qt(i(R), "restore")), Ce("click", Qe, () => qt(i(R), "discard")), c(re, ae);
              }, Re = (re) => {
                var ae = $u(), be = ke(ae);
                {
                  var Qe = (ot) => {
                    var he = Fu();
                    $(() => he.disabled = i(pe)), Ce("click", he, () => tr(i(R), "start")), c(ot, he);
                  }, Ct = (ot) => {
                    var he = Ou(), ut = ke(he), ht = v(ut, 2);
                    $(() => {
                      ut.disabled = i(pe), ht.disabled = i(pe);
                    }), Ce("click", ut, () => qt(i(R), "stop")), Ce("click", ht, () => qt(i(R), "restart")), c(ot, he);
                  };
                  V(be, (ot) => {
                    i(Be) ? ot(Qe) : ot(Ct, -1);
                  });
                }
                var It = v(be, 2), $t = v(It, 2);
                {
                  var Cr = (ot) => {
                    var he = Iu();
                    $(() => he.disabled = i(pe)), Ce("click", he, () => qt(i(R), "remove")), c(ot, he);
                  };
                  V($t, (ot) => {
                    i(Be) && ot(Cr);
                  });
                }
                $(() => It.disabled = i(pe)), Ce("click", It, () => tr(i(R), "edit")), c(re, ae);
              }, He = (re) => {
                var ae = Mu();
                c(re, ae);
              };
              V(te, (re) => {
                i(R).backup && i(Be) ? re(de) : !i(R).backup && (i(Be) || i(R).state === "running") ? re(Re, 1) : re(He, -1);
              });
            }
            h(y), c(T, y);
          }, ne = (T) => {
            var y = Pu();
            c(T, y);
          };
          V(P, (T) => {
            s() && i(R).managed && i(R).idFull ? T(S) : s() && T(ne, 1);
          });
        }
        var ye = v(P, 2);
        {
          var Se = (T) => {
            const y = /* @__PURE__ */ Ge(() => i(Le).action), te = /* @__PURE__ */ Ge(() => i(y) === "remove" || i(y) === "discard");
            var de = Yu(), Re = m(de), He = b(Re), re = v(Re, 2);
            {
              var ae = (he) => {
                var ut = Lu(), ht = v(ke(ut), 2), rr = v(m(ht));
                ri(rr), h(ht), $(() => rr.disabled = i(pe)), ai(rr, () => i(Rt), (kr) => k(Rt, kr)), c(he, ut);
              }, be = (he) => {
                var ut = Vu(), ht = ke(ut);
                {
                  var rr = (wt) => {
                    var kt = Bu(), Wt = v(m(kt));
                    ri(Wt), h(kt), $(() => Wt.disabled = i(pe)), ai(Wt, () => i(vt), (Ln) => k(vt, Ln)), c(wt, kt);
                  };
                  V(ht, (wt) => {
                    i(R).original || wt(rr);
                  });
                }
                var kr = v(ht, 2);
                {
                  var Pn = (wt) => {
                    var kt = Xn(), Wt = b(kt);
                    $(() => E(Wt, `Der aktuelle Container „${i(vt) ?? ""}“ wird selbst zur Sicherung. ${i(Le).current.state === "running" ? "Kurze Unterbrechung beim Wechsel. Der alte Stand wird gestartet." : "Der wiederhergestellte Container bleibt gestoppt."}`)), c(wt, kt);
                  }, on = (wt) => {
                    var kt = Xn(), Wt = b(kt);
                    $(() => E(Wt, `Der Container wird unter „${i(vt) ?? ""}“ ohne sofortigen Start wiederhergestellt.`)), c(wt, kt);
                  };
                  V(kr, (wt) => {
                    i(Le).current ? wt(Pn) : wt(on, -1);
                  });
                }
                Nt(2), c(he, ut);
              }, Qe = (he) => {
                var ut = Xn(), ht = b(ut);
                $(() => E(ht, `Die Anwendung wird ${i(y) === "restart" ? "kurz unterbrochen und neu gestartet" : "bis zum nächsten Start angehalten"}.`)), c(he, ut);
              };
              V(re, (he) => {
                i(te) ? he(ae) : i(y) === "restore" ? he(be, 1) : he(Qe, -1);
              });
            }
            var Ct = v(re, 2), It = m(Ct), $t = v(It, 2);
            let Cr;
            var ot = b($t, !0);
            h(Ct), h(de), $(
              (he) => {
                E(He, `${wr[i(y)] ?? ""} · ${i(R).name ?? ""}`), It.disabled = i(pe), Cr = Hr($t, 1, "btn", null, Cr, { danger: i(te) }), $t.disabled = he, E(ot, i(pe) ? "Bitte warten …" : wr[i(y)] + " bestätigen");
              },
              [
                () => i(pe) || i(te) && i(Rt) !== i(R).name || i(y) === "restore" && !i(vt).trim()
              ]
            ), Ce("click", It, () => k(Le, void 0)), Ce("click", $t, () => tr(i(R), i(y))), c(T, de);
          };
          V(ye, (T) => {
            i(Le)?.id === i(R).idFull && T(Se);
          });
        }
        h(Ee), $(
          (T, y) => {
            pt(Ee, "aria-label", i(R).name), M.disabled = i(pe), pt(M, "data-id", i(R).idFull || i(R).id), E(Q, i(R).original || i(R).name), pt(me, "title", i(R).image), E(Je, `${T ?? ""}${y ?? ""}`), Hr(Xe, 1, `badge ${i(Ye).tone ?? ""}`), E(lt, i(Ye).label), E(_t, i(R).status);
          },
          [
            () => i(R).image.split("@")[0],
            () => i(R).image.includes("@") ? " · " + i(R).image.split("@")[1].slice(7, 19) : ""
          ]
        ), Ce("click", M, () => L(i(R))), c(q, Ee);
      },
      (q) => {
        var R = Uu(), Ye = b(R, !0);
        $(() => E(Ye, i(ie) === "backups" ? "Noch keine Sicherungen vorhanden." : "Keine Container vorhanden.")), c(q, R);
      }
    ), c(x, A);
  }, n = (x, A = sa) => {
    var I = qu(), q = m(I), R = m(q), Ye = m(R), Be = v(m(Ye));
    {
      var nt = (N) => {
        var j = ui(), fe = b(j);
        $(() => E(fe, `${i(z) ?? ""} verfügbar`)), c(N, j);
      };
      V(Be, (N) => {
        i(z) && N(nt);
      });
    }
    h(Ye);
    var at = v(Ye, 2), we = b(at, !0);
    h(R);
    var Ee = v(R, 2), ze = b(Ee, !0);
    h(q);
    var Ve = v(q, 2);
    {
      var it = (N) => {
        var j = Qn(), fe = b(j, !0);
        $(() => E(fe, i(_) || i(u)?.error)), c(N, j);
      };
      V(Ve, (N) => {
        (i(_) || i(u)?.error) && N(it);
      });
    }
    var ct = v(Ve, 2);
    {
      var W = (N) => {
        var j = Hu();
        c(N, j);
      }, D = (N) => {
        var j = vn(), fe = ke(j);
        tt(fe, 17, () => i(F), (G) => G.idFull, (G, J) => {
          var xe = Gu(), Te = m(xe), oe = b(Te, !0), X = v(Te), M = m(X);
          a(M, () => i(J)), h(X), h(xe), $(() => E(oe, i(J).name)), c(G, xe);
        }), c(N, j);
      };
      V(ct, (N) => {
        i(F).length ? A() && N(D, 1) : N(W);
      });
    }
    h(I), $(
      (N) => {
        E(we, N), Ee.disabled = i(pe) || i(d) || i(u)?.busy || !i(F).length, E(ze, i(u)?.busy && !i(u).only ? "Prüfung läuft …" : "Alle Updates prüfen");
      },
      [
        () => i(u)?.last ? "Letzte Gesamtprüfung · " + U(i(u).last) : "Noch keine Gesamtprüfung"
      ]
    ), Ce("click", Ee, () => O("")), c(x, I);
  }, a = (x, A = sa) => {
    const I = /* @__PURE__ */ Ge(() => i(u)?.results[A().idFull]), q = /* @__PURE__ */ Ge(() => i(u)?.busy && (!i(u).only || i(u).only === A().idFull)), R = /* @__PURE__ */ Ge(() => i(u)?.installing === A().idFull);
    var Ye = tf(), Be = ke(Ye);
    {
      var nt = (D) => {
        var N = Ku();
        c(D, N);
      }, at = (D) => {
        var N = Wu();
        c(D, N);
      }, we = (D) => {
        var N = ju();
        c(D, N);
      }, Ee = (D) => {
        var N = Zu();
        c(D, N);
      }, ze = (D) => {
        var N = Qu(), j = ke(N);
        {
          var fe = (M) => {
            var Q = Ju(), me = v(ke(Q)), Je = b(me, !0);
            $(() => E(Je, i(I).error)), c(M, Q);
          };
          V(j, (M) => {
            i(I).error && M(fe);
          });
        }
        var G = v(j, 2);
        {
          var J = (M) => {
            var Q = ui(), me = b(Q, !0);
            $(() => E(me, i(I).error ? "Zuletzt Update verfügbar" : "Update verfügbar")), c(M, Q);
          }, xe = /* @__PURE__ */ Ge(() => p(i(I))), Te = (M) => {
            var Q = Xu();
            c(M, Q);
          };
          V(G, (M) => {
            i(xe) ? M(J) : i(I).error || M(Te, 1);
          });
        }
        var oe = v(G, 2), X = b(oe, !0);
        $((M) => E(X, M), [() => U(i(I).checked)]), c(D, N);
      };
      V(Be, (D) => {
        i(R) ? D(nt) : i(q) ? D(at, 1) : i(u)?.failed?.[A().idFull] ? D(we, 2) : i(I) ? D(ze, -1) : D(Ee, 3);
      });
    }
    var Ve = v(Be, 2), it = v(Ve, 2);
    {
      var ct = (D) => {
        var N = ef();
        $(() => N.disabled = i(pe) || i(d) || i(u)?.busy), Ce("click", N, () => tr(A(), "update")), c(D, N);
      }, W = /* @__PURE__ */ Ge(() => p(i(I)) && !i(q) && !i(R));
      V(it, (D) => {
        i(W) && D(ct);
      });
    }
    $(() => {
      Ve.disabled = i(R) || i(pe) || i(d) || i(u)?.busy, pt(Ve, "aria-label", "Updates prüfen für " + A().name);
    }), Ce("click", Ve, () => O(A().idFull)), c(x, Ye);
  };
  let s = sr(t, "containerAction"), l = sr(t, "updateCheck"), o = sr(t, "apiBase", 7, "/api/v1/plugins/docker"), f = sr(t, "view", 7, "operation"), u = /* @__PURE__ */ H(void 0), d = /* @__PURE__ */ H(!1), _ = /* @__PURE__ */ H(""), w = 0, C;
  const F = /* @__PURE__ */ Ge(() => i(Pe).filter((x) => x.managed && !x.backup)), z = /* @__PURE__ */ Ge(() => i(F).filter((x) => p(i(u)?.results[x.idFull])).length);
  function p(x) {
    return !!x?.latest && x.latest !== x.installed;
  }
  function U(x) {
    return new Date(x * 1e3).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" });
  }
  async function O(x) {
    if (!l()) return;
    clearTimeout(C);
    const A = ++w;
    k(d, x !== void 0);
    try {
      const I = await l()(x);
      if (A !== w) return;
      i(u)?.installing && !I.installing && Zt($e), k(u, I, !0), k(_, "");
    } catch (I) {
      A === w && (k(_, I instanceof Error ? I.message : "Prüfung fehlgeschlagen.", !0), k(u, void 0));
    } finally {
      A === w && (k(d, !1), C = setTimeout(() => {
        O();
      }, i(u)?.busy || i(u)?.installing ? 1200 : 3e4));
    }
  }
  pr(() => {
    if (i($e), l() && (i(ie) === "overview" || i(ie) === "containers") && !i(Ze))
      return O(), () => {
        w++, clearTimeout(C);
      };
  });
  let B = /* @__PURE__ */ H(null);
  const Y = [
    { id: "overview", label: "Übersicht" },
    { id: "containers", label: "Container" },
    { id: "backups", label: "Sicherungen" },
    { id: "images", label: "Images" },
    { id: "networks", label: "Netzwerke" },
    { id: "volumes", label: "Volumes" }
  ];
  let ie = /* @__PURE__ */ H("overview"), Ze = /* @__PURE__ */ H(null), ve = /* @__PURE__ */ H("loading"), ue = /* @__PURE__ */ H(""), $e = /* @__PURE__ */ H(0), Ne = /* @__PURE__ */ H(!1);
  const qe = /* @__PURE__ */ new Set();
  let Ie = /* @__PURE__ */ H(null), Pe = /* @__PURE__ */ H(Pt([])), Le = /* @__PURE__ */ H(void 0), Rt = /* @__PURE__ */ H(""), vt = /* @__PURE__ */ H(""), pe = /* @__PURE__ */ H(!1), Ot = /* @__PURE__ */ H(""), bt = /* @__PURE__ */ H("");
  const wr = {
    stop: "Stoppen",
    restart: "Neu starten",
    remove: "Entfernen",
    discard: "Sicherung entfernen",
    restore: "Wiederherstellen"
  };
  function qt(x, A) {
    k(Ot, k(bt, k(Rt, ""), !0), !0), k(vt, x.original || "recovered-" + x.idFull.slice(0, 12), !0), k(
      Le,
      {
        id: x.idFull,
        action: A,
        current: i(Pe).find((I) => I.name === x.original)
      },
      !0
    );
  }
  async function tr(x, A) {
    if (!s() || i(pe)) return;
    k(Ot, k(bt, ""), !0), k(pe, !0);
    const I = { id: x.idFull, name: x.name, state: x.state, action: A };
    A !== "start" && A !== "edit" && A !== "update" && (I.confirm = A === "remove" || A === "discard" ? i(Rt) : x.name), A === "restore" && (I.target = i(vt), i(Le)?.current && (I.current = i(Le).current.idFull, I.currentState = i(Le).current.state));
    try {
      await s()(I), k(Le, void 0), A !== "edit" && A !== "update" && (k(
        bt,
        A === "restore" ? "Wiederhergestellt als " + i(vt) + "." : x.name + " · Aktion ausgeführt.",
        !0
      ), Zt($e));
    } catch (q) {
      k(Ot, q instanceof Error ? q.message : "Aktion fehlgeschlagen.", !0);
    } finally {
      k(pe, !1);
    }
  }
  let xr = /* @__PURE__ */ H(Pt([])), Pr = /* @__PURE__ */ H(Pt([])), Lr = /* @__PURE__ */ H(Pt([]));
  pr(() => {
    const x = f() === "settings" ? "settings" : i(ie), A = o();
    i($e);
    const I = new AbortController();
    return qe.has(x) ? k(Ne, !0) : k(ve, "loading"), k(ue, ""), (async () => {
      try {
        if (x === "settings")
          k(B, await Mt(A, "/status", I.signal), !0);
        else if (x === "overview") {
          const [q, R] = await Promise.all([
            Mt(A, "/info", I.signal),
            Mt(A, "/containers", I.signal)
          ]);
          k(Ie, q, !0), k(Pe, R ?? [], !0);
        } else x === "containers" || x === "backups" ? k(Pe, await Mt(A, "/containers", I.signal) ?? [], !0) : x === "images" ? k(xr, await Mt(A, "/images", I.signal) ?? [], !0) : x === "networks" ? k(Pr, await Mt(A, "/networks", I.signal) ?? [], !0) : k(Lr, await Mt(A, "/volumes", I.signal) ?? [], !0);
        qe.add(x), k(ve, "ready"), k(Ne, !1);
      } catch (q) {
        if (I.signal.aborted) return;
        k(Ne, !1), q instanceof mr && q.status === 401 && ln(), k(ue, q instanceof mr ? q.message : "Die Daten konnten nicht geladen werden.", !0), k(ve, "error");
      }
    })(), () => I.abort();
  });
  function ln() {
    t.$$host.dispatchEvent(new CustomEvent($o, { bubbles: !0, composed: !0 }));
  }
  let Tr = /* @__PURE__ */ H(null);
  function L(x) {
    k(Ze, x.idFull || x.id, !0), k(Tr, i(Ze), !0);
  }
  function le() {
    k(Ze, null);
  }
  pr(() => {
    if (i(Ze) !== null || i(Tr) === null || i(ve) !== "ready") return;
    const x = i(Tr), A = t.$$host.shadowRoot, I = Array.from(A?.querySelectorAll("button[data-id]") ?? []).find((q) => q.dataset.id === x);
    I && (I.focus(), k(Tr, null));
  });
  var De = {
    get containerAction() {
      return s();
    },
    set containerAction(x) {
      s(x), Bt();
    },
    get updateCheck() {
      return l();
    },
    set updateCheck(x) {
      l(x), Bt();
    },
    get apiBase() {
      return o();
    },
    set apiBase(x = "/api/v1/plugins/docker") {
      o(x), Bt();
    },
    get view() {
      return f();
    },
    set view(x = "operation") {
      f(x), Bt();
    }
  }, ge = vn(), rt = ke(ge);
  {
    var yr = (x) => {
      var A = af(), I = m(A), q = v(m(I), 2), R = b(q, !0);
      h(I);
      var Ye = v(I, 2);
      {
        var Be = (we) => {
          var Ee = rf();
          c(we, Ee);
        }, nt = (we) => {
          var Ee = Qn(), ze = b(Ee, !0);
          $(() => E(ze, i(ue))), c(we, Ee);
        }, at = (we) => {
          var Ee = nf(), ze = v(m(Ee), 2), Ve = m(ze);
          let it;
          var ct = b(Ve, !0);
          h(ze);
          var W = v(ze, 3), D = b(W, !0), N = v(W, 3), j = b(N, !0), fe = v(N, 3), G = b(fe, !0);
          h(Ee), $(() => {
            it = Hr(Ve, 1, "badge", null, it, { ok: i(B).reachable, warn: !i(B).reachable }), E(ct, i(B).reachable ? "Erreichbar" : "Nicht erreichbar"), E(D, i(B).engineVersion || "Unbekannt"), E(j, i(B).socket), E(G, i(B).pluginVersion || "Unbekannt");
          }), c(we, Ee);
        };
        V(Ye, (we) => {
          i(ve) === "loading" ? we(Be) : i(ve) === "error" ? we(nt, 1) : i(B) && we(at, 2);
        });
      }
      h(A), $(() => {
        pt(A, "aria-busy", i(Ne)), q.disabled = i(Ne) || i(ve) === "loading", E(R, i(Ne) ? "Aktualisiert …" : i(ve) === "error" ? "Erneut versuchen" : "Aktualisieren");
      }), Ce("click", q, () => Zt($e)), c(x, A);
    }, Br = (x) => {
      ms(x, {
        get apiBase() {
          return o();
        },
        get id() {
          return i(Ze);
        },
        onback: le,
        onunauthorized: ln
      });
    }, Rr = (x) => {
      var A = Nf(), I = ke(A), q = m(I);
      tt(q, 21, () => Y, (W) => W.id, (W, D) => {
        var N = sf();
        let j;
        var fe = b(N, !0);
        $(() => {
          j = Hr(N, 1, "tab", null, j, { active: i(ie) === i(D).id }), pt(N, "aria-pressed", i(ie) === i(D).id), N.disabled = i(pe), E(fe, i(D).label);
        }), Ce("click", N, () => {
          k(Le, void 0), k(bt, k(Ot, ""), !0), k(ie, i(D).id, !0);
        }), c(W, N);
      }), h(q);
      var R = v(q, 2), Ye = b(R, !0);
      h(I);
      var Be = v(I, 2), nt = m(Be);
      {
        var at = (W) => {
          var D = lf();
          c(W, D);
        }, we = (W) => {
          var D = of(), N = m(D), j = b(N, !0), fe = v(N, 2);
          h(D), $(() => E(j, i(ue))), Ce("click", fe, () => Zt($e)), c(W, D);
        }, Ee = (W) => {
          var D = uf(), N = ke(D), j = m(N), fe = m(j), G = b(fe, !0);
          Nt(), h(j);
          var J = v(j, 2), xe = m(J), Te = b(xe, !0);
          Nt(), h(J);
          var oe = v(J, 2), X = m(oe), M = b(X, !0);
          Nt(), h(oe);
          var Q = v(oe, 2), me = m(Q), Je = b(me, !0);
          Nt(), h(Q), h(N);
          var st = v(N, 2);
          {
            var Xe = (de) => {
              n(de, () => !0);
            };
            V(st, (de) => {
              l() && de(Xe);
            });
          }
          var lt = v(st, 2), Ke = v(m(lt), 2), _t = v(m(Ke)), Me = b(_t, !0), Ae = v(_t, 3), Ue = b(Ae, !0), We = v(Ae, 3), Kt = b(We, !0), P = v(We, 3), S = b(P, !0), ne = v(P, 3), ye = b(ne, !0);
          h(Ke), h(lt);
          var Se = v(lt, 2), T = v(m(Se), 2), y = b(T), te = v(T, 2);
          h(Se), $(() => {
            E(G, i(Ie).containers.running), E(Te, i(Ie).containers.paused), E(M, i(Ie).containers.stopped), E(Je, i(Ie).images), E(Me, i(Ie).name), E(Ue, i(Ie).version), E(Kt, i(Ie).storageDriver), E(S, i(Ie).rootDir), E(ye, i(Ie).containers.total), E(y, `${i(Ie).containers.total ?? ""} Container, davon ${i(Ie).containers.running ?? ""} laufend.`);
          }), Ce("click", te, () => k(ie, "containers")), c(W, D);
        }, ze = (W) => {
          var D = vf(), N = ke(D);
          {
            var j = (M) => {
              n(M, () => !1);
            };
            V(N, (M) => {
              i(ie) === "containers" && l() && M(j);
            });
          }
          var fe = v(N, 2);
          {
            var G = (M) => {
              var Q = Qn(), me = b(Q, !0);
              $(() => E(me, i(Ot))), c(M, Q);
            };
            V(fe, (M) => {
              i(Ot) && M(G);
            });
          }
          var J = v(fe, 2);
          {
            var xe = (M) => {
              var Q = ff(), me = b(Q, !0);
              $(() => E(me, i(bt))), c(M, Q);
            };
            V(J, (M) => {
              i(bt) && M(xe);
            });
          }
          var Te = v(J, 2);
          {
            var oe = (M) => {
              var Q = df();
              c(M, Q);
            };
            V(Te, (M) => {
              i(ie) === "backups" && M(oe);
            });
          }
          var X = v(Te, 2);
          r(X), c(W, D);
        }, Ve = (W) => {
          var D = ea(), N = m(D);
          {
            var j = (G) => {
              var J = cf();
              c(G, J);
            }, fe = (G) => {
              var J = Ef(), xe = m(J), Te = v(m(xe));
              tt(Te, 21, () => i(xr), (oe) => oe.idFull || oe.id, (oe, X) => {
                var M = gf(), Q = m(M), me = m(Q);
                {
                  var Je = (S) => {
                    var ne = vn(), ye = ke(ne);
                    tt(ye, 17, () => i(X).tags ?? [], Jt, (Se, T) => {
                      var y = fi(), te = b(y, !0);
                      $(() => E(te, i(T))), c(Se, y);
                    }), c(S, ne);
                  }, st = (S) => {
                    var ne = _f();
                    c(S, ne);
                  };
                  V(me, (S) => {
                    (i(X).tags ?? []).length > 0 ? S(Je) : S(st, -1);
                  });
                }
                var Xe = v(me), lt = b(Xe, !0);
                h(Q);
                var Ke = v(Q), _t = b(Ke, !0), Me = v(Ke), Ae = b(Me, !0), Ue = v(Me), We = m(Ue);
                {
                  var Kt = (S) => {
                    var ne = hf();
                    c(S, ne);
                  }, P = (S) => {
                    var ne = pf();
                    c(S, ne);
                  };
                  V(We, (S) => {
                    i(X).inUse ? S(Kt) : S(P, -1);
                  });
                }
                h(Ue), h(M), $(
                  (S, ne) => {
                    E(lt, i(X).id), E(_t, S), E(Ae, ne);
                  },
                  [
                    () => cr(i(X).sizeBytes),
                    () => _n(i(X).created)
                  ]
                ), c(oe, M);
              }), h(Te), h(xe), h(J), c(G, J);
            };
            V(N, (G) => {
              i(xr).length === 0 ? G(j) : G(fe, -1);
            });
          }
          h(D), c(W, D);
        }, it = (W) => {
          var D = ea(), N = m(D);
          {
            var j = (G) => {
              var J = mf();
              c(G, J);
            }, fe = (G) => {
              var J = yf(), xe = m(J), Te = v(m(xe));
              tt(Te, 21, () => i(Pr), (oe) => oe.idFull || oe.id, (oe, X) => {
                var M = Tf(), Q = m(M), me = m(Q, !0), Je = v(me), st = b(Je, !0);
                h(Q);
                var Xe = v(Q), lt = b(Xe, !0), Ke = v(Xe);
                tt(
                  Ke,
                  21,
                  () => i(X).subnets ?? [],
                  Jt,
                  (Me, Ae) => {
                    var Ue = wf(), We = m(Ue, !0), Kt = v(We);
                    {
                      var P = (S) => {
                        var ne = bf(), ye = b(ne);
                        $(() => E(ye, `(Gateway ${i(Ae).gateway ?? ""})`)), c(S, ne);
                      };
                      V(Kt, (S) => {
                        i(Ae).gateway && S(P);
                      });
                    }
                    h(Ue), $(() => E(We, i(Ae).subnet)), c(Me, Ue);
                  },
                  (Me) => {
                    Nt();
                    var Ae = us("–");
                    c(Me, Ae);
                  }
                ), h(Ke);
                var _t = v(Ke);
                tt(
                  _t,
                  21,
                  () => i(X).containers ?? [],
                  Jt,
                  (Me, Ae) => {
                    var Ue = fi(), We = b(Ue, !0);
                    $(() => E(We, i(Ae).name)), c(Me, Ue);
                  },
                  (Me) => {
                    var Ae = xf();
                    c(Me, Ae);
                  }
                ), h(_t), h(M), $(() => {
                  E(me, i(X).name), E(st, i(X).id), E(lt, i(X).driver);
                }), c(oe, M);
              }), h(Te), h(xe), h(J), c(G, J);
            };
            V(N, (G) => {
              i(Pr).length === 0 ? G(j) : G(fe, -1);
            });
          }
          h(D), c(W, D);
        }, ct = (W) => {
          var D = ea(), N = m(D);
          {
            var j = (G) => {
              var J = Rf();
              c(G, J);
            }, fe = (G) => {
              var J = kf(), xe = m(J), Te = v(m(xe));
              tt(Te, 21, () => i(Lr), (oe) => oe.name, (oe, X) => {
                var M = Cf(), Q = m(M), me = b(Q, !0), Je = v(Q), st = b(Je, !0), Xe = v(Je), lt = b(Xe, !0), Ke = v(Xe), _t = b(Ke, !0), Me = v(Ke), Ae = b(Me, !0);
                h(M), $(
                  (Ue, We) => {
                    E(me, i(X).name), E(st, i(X).driver), E(lt, i(X).mountpoint), E(_t, Ue), E(Ae, We);
                  },
                  [
                    () => i(X).sizeBytes == null ? "nicht ermittelt" : cr(i(X).sizeBytes),
                    () => _n(i(X).created)
                  ]
                ), c(oe, M);
              }), h(Te), h(xe), h(J), c(G, J);
            };
            V(N, (G) => {
              i(Lr).length === 0 ? G(j) : G(fe, -1);
            });
          }
          h(D), c(W, D);
        };
        V(nt, (W) => {
          i(ve) === "loading" ? W(at) : i(ve) === "error" ? W(we, 1) : i(ie) === "overview" && i(Ie) ? W(Ee, 2) : i(ie) === "containers" || i(ie) === "backups" ? W(ze, 3) : i(ie) === "images" ? W(Ve, 4) : i(ie) === "networks" ? W(it, 5) : i(ie) === "volumes" && W(ct, 6);
        });
      }
      h(Be), $(() => {
        R.disabled = i(Ne) || i(pe), E(Ye, i(Ne) ? "Aktualisiert …" : "Aktualisieren"), pt(Be, "aria-busy", i(Ne));
      }), Ce("click", R, () => {
        k(Le, void 0), k(Ot, k(bt, ""), !0), Zt($e);
      }), c(x, A);
    };
    V(rt, (x) => {
      f() === "settings" ? x(yr) : i(Ze) ? x(Br, 1) : x(Rr, -1);
    });
  }
  return c(e, ge), ba(De);
}
ls(["click"]);
customElements.define("nexos-plugin-docker", hs(Df, { containerAction: {}, updateCheck: {}, apiBase: {}, view: {} }, [], [], { mode: "open" }, to));
