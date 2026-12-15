const Wt = /* @__PURE__ */ Symbol("$state"), Ci = /* @__PURE__ */ Symbol("component"), aa = /* @__PURE__ */ Symbol("legacy props"), xi = /* @__PURE__ */ Symbol("attributes"), fn = /* @__PURE__ */ Symbol("class"), dn = /* @__PURE__ */ Symbol("style"), cn = /* @__PURE__ */ Symbol("text"), Er = /* @__PURE__ */ Symbol("form reset");
const la = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), or = 3, ur = 8, oa = 1, ua = 2, yi = 4, fa = 8, da = 16, ca = 1, Ni = "[", Di = "[!", vn = "[?", yn = "]", mt = {}, Re = /* @__PURE__ */ Symbol("uninitialized"), va = "http://www.w3.org/1999/xhtml", Ai = !1;
function _a() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function Or(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function ha() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function pa() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let L = !1;
function Ze(e) {
  L = e;
}
let Y;
function Ie(e) {
  if (e === null)
    throw Or(), mt;
  return Y = e;
}
function $r() {
  return Ie(/* @__PURE__ */ et(Y));
}
function h(e) {
  if (L) {
    if (/* @__PURE__ */ et(Y) !== null)
      throw Or(), mt;
    Y = e;
  }
}
function ft(e = 1) {
  if (L) {
    for (var t = e, r = Y; t--; )
      r = /** @type {TemplateNode} */
      /* @__PURE__ */ et(r);
    Y = r;
  }
}
function _n(e = !0) {
  for (var t = 0, r = Y; ; ) {
    if (tt(r) === ur) {
      var n = Ot(r) ?? "";
      if (n === yn) {
        if (t === 0) return r;
        t -= 1;
      } else (n === Ni || n === Di || // "[?" followed by the serialized error, for failed boundaries
      n.startsWith(vn) || // "[1", "[2", etc. for if blocks
      n[0] === "[" && !isNaN(Number(n.slice(1)))) && (t += 1);
    }
    var i = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ et(r)
    );
    e && zn(r), r = i;
  }
}
function Nn(e) {
  if (!e || tt(e) !== ur)
    throw Or(), mt;
  return Ot(e) ?? "";
}
var Ir = Array.isArray, Ea = Array.prototype.indexOf, Ht = Array.prototype.includes, Lr = Array.from, Tr = Object.keys, rr = Object.defineProperty, ct = Object.getOwnPropertyDescriptor, ga = Object.getOwnPropertyDescriptors, ma = Object.prototype, wa = Array.prototype, Fi = Object.getPrototypeOf, Qn = Object.isExtensible;
const ba = () => {
};
function Ta(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Ra() {
  var e, t, r = new Promise((n, i) => {
    e = n, t = i;
  });
  return { promise: r, resolve: e, reject: t };
}
function Ca(e) {
  var t = G;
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
function xa(e, t, r) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function ya(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Na() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Da(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Aa() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Fa() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function Si() {
  throw new Error("https://svelte.dev/e/invalid_bundler_config");
}
function Sa() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function ka() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Oa() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function $a() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let Dn = !1, Ia = !1, An = !1, Le = null;
function Rr(e) {
  Le = e;
}
function Fn(e, t = !1, r) {
  Le = {
    p: Le,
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
function Sn(e) {
  var t = (
    /** @type {ComponentContext} */
    Le
  ), r = t.e;
  if (r !== null) {
    t.e = null;
    for (var n of r)
      Vi(n);
  }
  return e !== void 0 && (t.x = e), t.i = !0, Le = t.p, ki(e);
}
function ki(e = {}) {
  return rr(e, Ci, { value: !0 }), e;
}
function Oi() {
  return !0;
}
let At = [];
function $i() {
  var e = At;
  At = [], Ta(e);
}
function kn(e) {
  if (At.length === 0 && !Jt) {
    var t = At;
    queueMicrotask(() => {
      t === At && $i();
    });
  }
  At.push(e);
}
function La() {
  for (; At.length > 0; )
    $i();
}
function Ii(e) {
  return e === this.v;
}
function Ya(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Li(e) {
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
const Ma = -7169;
function Fe(e, t) {
  e.f = e.f & Ma | t;
}
function fr(e) {
  (e.f & 512) !== 0 || e.edges === null ? Fe(e, 1024) : Fe(e, 4096);
}
// @__NO_SIDE_EFFECTS__
function Br(e) {
  var t = 2050;
  return G !== null && (G.f |= 524288), {
    ctx: Le,
    deps: null,
    dv: null,
    edges: null,
    effects: null,
    equals: Ii,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      Re
    ),
    wv: 0,
    parent: G,
    ac: null
  };
}
const ei = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function gr(e) {
  const t = /* @__PURE__ */ Br(e);
  return ji(t), t;
}
// @__NO_SIDE_EFFECTS__
function Va(e) {
  const t = /* @__PURE__ */ Br(e);
  return t.equals = Li, t;
}
function za(e) {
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
  var t = G, r = e.parent;
  if (!ot && r !== null && e.v !== Re && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & 24576) !== 0)
    return _a(), fr(e), e.v;
  wt(r);
  try {
    return za(e), Xi(e);
  } finally {
    wt(t);
  }
}
function nr(e) {
  var t = (
    /** @type {Derived} */
    e
  );
  if (Pn(t)) {
    var r = Ce?.records, n = r?.get(t);
    n !== void 0 && Fr(n.deps, n.dv) ? (r.delete(t), ts(t, n)) : Pr(t);
  }
}
function Cr(e) {
  var t = (
    /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
    Ft
  ), r = t.get(e);
  if (r !== void 0 || Ve !== null && (e.f & 512) === 0 && (r = _l(e), r !== void 0))
    return r;
  var n = sr, i = (
    /** @type {Batch} */
    Ce
  ), s = (
    /** @type {Map<Value, BatchValue>} */
    j.get(e)
  ), a = s ?? e, l = s === void 0 ? (e.f & 67108864) !== 0 : s.assigned, f = (
    /** @type {DerivedRecord | undefined} */
    i.get_record(e)
  );
  return l && !Bn((f ?? e).deps, a.wv) ? r = a : f !== void 0 && Fr(f.deps, f.dv) ? r = f : s === void 0 && !l && e.dv !== null && Fr(e.deps, e.dv) ? r = e : (Pr(e), r = /** @type {DerivedRecord | undefined} */
  i.records?.get(e) ?? e), (e.f & 512) !== 0 ? t.set(e, r) : Ve !== null && hl(e, r, n), r;
}
function Ha(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & 134217728) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = ba), Mn(t), $n(t));
}
function Bi(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && ar(t);
}
function xr(e, t) {
  var r = {
    f: 0,
    v: e,
    reactions: null,
    equals: Ii,
    rv: 0,
    wv: 0
  };
  return r;
}
// @__NO_SIDE_EFFECTS__
function K(e, t) {
  const r = xr(e);
  return ji(r), r;
}
// @__NO_SIDE_EFFECTS__
function Pi(e, t = !1, r = !0) {
  const n = xr(e);
  return t || (n.equals = Li), n;
}
function Zt(e) {
  M !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!qe || (M.f & 131072) !== 0) && Oi() && (M.f & 4325394) !== 0 && (Je === null || !Je.has(e)) && Oa();
}
function I(e, t, r = !1) {
  return Zt(e), dt(e, t, r);
}
function dt(e, t, r = !1) {
  let n = r ? We(t) : t;
  return yr(e, n, Qt);
}
function Ua(e, t) {
  return Zt(e), yr(e, t, Qt);
}
function yr(e, t, r = null) {
  var n = e.equals(t) && (e.f & 8388608) === 0, i = j?.get(e);
  if (!n || i !== void 0 && (i.e || !e.equals.call(i, t))) {
    var s = Ke.ensure();
    (e.f & 67110914) === 2050 && Pr(
      /** @type {Derived} */
      e
    ), s.capture(e, t, n, !1, r), G !== null && (G.f & 1024) !== 0 && (G.f & 96) === 0 && (Me === null ? cl([e]) : Me.push(e));
  } else ot && Mi(e);
  return t;
}
function Lt(e, t = 1) {
  var r = d(e), n = t === 1 ? r++ : r--;
  return Ua(e, r), n;
}
function ti(e) {
  dt(e, e.v + 1);
}
let pt = null, It = null, te = null, vr = null, ne = null;
function hn(e) {
  ne = e;
}
function Nr(e) {
  var t = ne = {
    reverted_values: new Map(ne?.reverted_values),
    derived_cache: /* @__PURE__ */ new Map(),
    parent: ne
  };
  for (const [r, n] of e ?? []) t.reverted_values.set(r, n);
  return t;
}
function Mi(e) {
  for (var t = ne; t !== null; t = t.parent)
    t.reverted_values.delete(e), t.derived_cache.clear();
}
let j = null, Ft = null, Ce = null, pn = null;
var Jr = /* @__PURE__ */ new Set();
let Jt = !1, Xt = null, Qt = null;
var ri = 0, Nt = null, Xr = 0;
let Ga = 1, Qr = null, ni = 0;
const En = [], Dr = [];
function qa(e) {
  for (let t = Dr.length - 1; t >= 0; t--)
    e.wv >= Dr[t] && En[t].push(e);
}
class Ke {
  id = Ga++;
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
    It === null ? pt = It = this : (It.next = this, this.prev = It), It = this;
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
    if (te = vr = this, this.#i.length > 0) {
      for (const R of this.#i) {
        var t = this.#t.get(R) ?? 0;
        t <= 1 ? this.#t.delete(R) : this.#t.set(R, t - 1);
      }
      this.#i.length = 0;
    }
    if (ne?.derived_cache.clear(), this.started = !0, Qr = this.id, this.#a.size > 0) {
      for (const [R, D] of this.#a) this.#m(R, D);
      this.#a.clear();
    }
    this.activate();
    for (var r = Xt = [], n = [], i = Qt = [], s = ni + 1; this.#n.length > 0; ) {
      ri++ > 1e3 && (this.#_(), Wa());
      var a = ++ni, l = this.#h(a);
      En.push(l), Dr.push(a);
      try {
        for (let R = 0; R < l.length; R++) {
          var f = l[R];
          (f.f & 16384) === 0 && this.#E(f, r, n, a);
        }
      } catch (R) {
        const D = this.#v();
        if (D)
          this.#o(n), this.#o(r), this.#o(this.#n), this.#o(i);
        else {
          for (const S of this.#n)
            Fe(S, 1024);
          for (const S of i)
            Fe(S, 1024);
        }
        this.#n = [];
        for (const S of l)
          gn(S, 0);
        throw D || this.discard(), R;
      } finally {
        En.pop(), Dr.pop();
      }
      if (this.#n.length > 0) {
        for (const R of n) this.#n.push(R);
        for (const R of r) this.#n.push(R);
        n.length = 0, r.length = 0;
      }
    }
    if (te = null, i.length > 0) {
      var o = Ke.ensure();
      for (const R of i)
        (R.f & 1024) === 0 && o.schedule(R, 4096);
    }
    if (Xt = null, Qt = null, this.merge_requests.size > 0) {
      const R = Array.from(this.merge_requests, Pa).filter((D) => D !== this && D.linked && !D.is_fork).sort((D, S) => D.id - S.id);
      if (this.merge_requests.clear(), R.length > 0) {
        this.#o(n), this.#o(r);
        for (var u = this, c = R.length; c--; ) {
          var p = R[c];
          p !== u && (p.#T(u), u = p);
        }
        return u;
      }
    }
    if (this.#v()) {
      this.#o(n), this.#o(r);
      for (const R of this.#l)
        gn(R, s);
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
    var x = _r, $ = Bt;
    try {
      _r = !0;
      var _ = ii(n);
      ii(r, _);
    } finally {
      _r = x, Bt = $;
    }
    this.#s?.resolve();
    var F = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      te
    );
    if (this.#t.size === 0 && (this.#n.length === 0 || F !== null) && this.#_(), F !== null && ne !== null)
      for (const [R, D] of ne.reverted_values)
        F.previous.get(R)?.wv !== D.wv && ne.reverted_values.delete(R);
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
  #E(t, r, n, i) {
    t.wv = i - 1;
    for (var s = t.first; s !== null; ) {
      var a = s.f, l = (a & 96) !== 0, f = l && s.wv < i, o = f || (a & 139264) !== 0 || this.#d(s);
      if (!o && s.fn !== null) {
        l ? (a & 64) !== 0 && (s.wv = i - 1) : (a & 4) !== 0 ? r.push(s) : Pn(s) && ar(s);
        var u = s.first;
        if (u !== null) {
          s = u;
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
    var a = this.previous.get(t), l = Ja(this, t);
    a === void 0 && (a = l?.previous.get(t), a === void 0 && (t.v !== Re || (t.f & 4194306) === 0) && (a = {
      v: t.v,
      wv: t.wv,
      e: (t.f & 8388608) !== 0,
      assigned: (t.f & 67108864) !== 0
    }), a !== void 0 && this.previous.set(t, a)), ot ? Mi(t) : a !== void 0 && (ne?.reverted_values.set(t, a), ne?.derived_cache.clear());
    var f = {
      v: r,
      wv: n ? t.wv : Yn(),
      e: i,
      // a write to a derived is an assignment
      assigned: (t.f & 2) !== 0,
      async: (t.f & 4194304) !== 0
    };
    this.current.set(t, f), _r && (Bt ??= /* @__PURE__ */ new Set()).add(t), j?.set(t, f), n && Ln(), Ft?.delete(
      /** @type {Derived} */
      t
    ), !this.is_fork && l !== null && l.previous.set(t, f), !this.is_fork && !n && l === null && Xa(t, f), n || (Nt = null, Xr = 0, this.mark(t, 2048, s), Nt = null);
  }
  deactivate() {
    te = vr = j = Ft = Ce = null;
  }
  flush() {
    var t = Nr(this.previous);
    try {
      if (this.#c(), Jr.size > 0)
        for (const r of Jr)
          Jr.delete(r), r.linked && !r.#f && r.#c();
    } finally {
      ri = 0, pn = null, Xt = null, Qt = null, ne = t.parent, this.deactivate();
    }
  }
  discard() {
    this.#R(this.#r);
    for (const t of this.async_deriveds.values())
      t.reject(ei);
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
    t === null || t.size === 0 || (Tl(() => {
      for (const [n, i] of t) {
        if (i === null) {
          n(this);
          continue;
        }
        var r = Nr();
        for (const [s, a] of i)
          r.reverted_values.has(s) && r.reverted_values.set(s, a);
        try {
          n(this);
        } finally {
          ne = r.parent;
        }
      }
    }), t.clear());
  }
  settled() {
    return (this.#s ??= Ra()).promise;
  }
  static ensure() {
    if (te === null) {
      const t = te = new Ke();
      vr === null && !Jt && kn(() => {
        t.started || t.flush();
      });
    }
    return te;
  }
  /**
   * Make this the current batch, and its view of the world the active one
   */
  activate() {
    te = this, Ce = this, Qr !== this.id && (Qr = null);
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
    var i = t.reactions;
    if (i !== null) {
      var s = i.length;
      if (Xr += s, Xr > 1e5 && Nt === null && (Nt = /* @__PURE__ */ new Set()), Nt !== null) {
        if (Nt.has(t)) return;
        Nt.add(t);
      }
      for (var a = 0; a < s; a++) {
        var l = i[a], f = l.f, o = (f & 2048) === 0;
        if ((f & 2) !== 0) {
          o && Fe(l, r);
          var u = (
            /** @type {Derived} */
            l
          );
          Ft?.delete(u), this.mark(u, 4096, n);
        } else if (o) {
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
    if (pn = t, vr === this || !this.started && !this.is_fork && t === M) {
      this.#m(t, r);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && Ce === null) {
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
          var n = (i.f & 4194304) !== 0 && oi(s) && !oi(i);
          if (t && !n && (ts(i, s), (i.f & 4194304) !== 0))
            for (let a = pt; a !== null; a = a.next)
              a !== this && !a.records?.has(i) && a.async_deriveds.get(
                /** @type {Effect} */
                i
              )?.reject(ei);
          wl(i);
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
      t === null ? pt = r : t.next = r, r === null ? It = t : r.prev = t, this.linked = !1, this.#C();
    }
  }
}
let Ka = null;
function er(e) {
  return ja(e);
}
function ja(e) {
  var t = Jt, r = Ce !== te ? Ce : null;
  Jt = !0;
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
    Jt = t, Ce = r;
  }
}
function Wa() {
  try {
    Aa();
  } catch (e) {
    Yr(e, pn);
  }
}
var _r = !1, Bt = null;
let it = null, vt = null;
function Za(e) {
  if ((e.f & 32772) !== 4) return !1;
  for (var t = e.b; t !== null; t = t.parent)
    if (t.is_pending)
      return t.defer_effect(e), !0;
  return !1;
}
function ii(e, t = null) {
  var r = e.length;
  if (r === 0) return t;
  for (var n = 0; n < r; ) {
    var i = e[n++];
    if ((i.f & 24576) === 0 && // don't run if already marked for destruction in the next batch
    // (this can happen if an effect writes a value which e.g. makes an if block falsy)
    !te?.is_skipped(i) && !Za(i) && Pn(i)) {
      it = /* @__PURE__ */ new Set();
      var s = ir;
      if (ar(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && In(i), it?.size > 0) {
        var a = ne;
        t !== null && Nr(t);
        var l = vt;
        vt = new Map(t);
        try {
          for (const o of it) {
            if ((o.f & 24576) !== 0 || te?.is_skipped(o)) continue;
            const u = [o];
            let c = o.parent;
            for (; c !== null; )
              it.has(c) && (it.delete(c), u.push(c)), c = c.parent;
            for (let p = u.length - 1; p >= 0; p--) {
              const E = u[p];
              (E.f & 24576) !== 0 || te?.is_skipped(E) || ar(E);
            }
          }
        } finally {
          vt = l, it?.clear(), ne = a;
        }
      }
      if (ir !== s && te !== null && Bt !== null)
        for (const o of Bt) {
          var f = te.current.get(o);
          f !== void 0 && f.wv > s && (t ??= /* @__PURE__ */ new Map()).set(o, f);
        }
    }
    Bt?.clear();
  }
  return it = null, t;
}
function Ja(e, t) {
  for (var r = e.next; r !== null && (r.is_fork || !r.current.has(t)); )
    r = r.next;
  return r;
}
function Xa(e, t) {
  Ln(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | 8388608 : e.f & -8388609, (e.f & 2) !== 0 && (e.f |= 67108864, fr(
    /** @type {Derived} */
    e
  ));
}
function gn(e, t) {
  if (!(t !== 0 && (e.f & 32) !== 0 && e.wv < t)) {
    Fe(e, 1024);
    for (var r = e.first; r !== null; )
      gn(r, t), r = r.next;
  }
}
function Qa(e) {
  G === null && (M === null && Da(), Na()), ot && ya();
}
function el(e, t) {
  var r = t.last;
  r === null ? t.last = t.first = e : (r.next = e, e.prev = r, t.last = e);
}
function lt(e, t) {
  var r = G;
  r !== null && (r.f & 8192) !== 0 && (e |= 8192);
  var n = {
    ctx: Le,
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
    Xt !== null ? Xt.push(n) : Ke.ensure().schedule(n, 2048);
  else if (t !== null) {
    try {
      ar(n);
    } catch (a) {
      throw ze(n), a;
    }
    i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && // either `null`, or a singular child
    (i.f & 524288) === 0 && (i = i.first, (e & 16) !== 0 && (e & 65536) !== 0 && i !== null && (i.f |= 65536));
  }
  if (i !== null && (i.parent = r, r !== null && el(i, r), M !== null && (M.f & 2) !== 0 && (e & 64) === 0)) {
    var s = (
      /** @type {Derived} */
      M
    );
    (s.effects ??= []).push(i);
  }
  return n;
}
function tl() {
  return M !== null && !qe;
}
function rl(e) {
  const t = lt(8, null);
  return Fe(t, 1024), t.teardown = e, t;
}
function mr(e) {
  Qa();
  var t = (
    /** @type {Effect} */
    G.f
  ), r = !M && (t & 32) !== 0 && Le !== null && !Le.i;
  if (r) {
    var n = (
      /** @type {ComponentContext} */
      Le
    );
    (n.e ??= []).push(e);
  } else
    return Vi(e);
}
function Vi(e) {
  return lt(4, e);
}
function nl(e) {
  Ke.ensure();
  const t = lt(524352, e);
  return () => {
    ze(t);
  };
}
function il(e) {
  Ke.ensure();
  const t = lt(524352, e);
  return (r = {}) => new Promise((n) => {
    r.outro ? Vt(t, () => {
      ze(t), n(void 0);
    }) : (ze(t), n(void 0));
  });
}
function sl(e) {
  return lt(4, e);
}
function al(e, t = 0) {
  return lt(8 | t, e);
}
function ee(e, t = [], r = [], n = []) {
  Ba(n, t, r, (i) => {
    lt(8, () => {
      e(...i.map(d));
    });
  });
}
function On(e, t = 0) {
  var r = lt(16 | t, e);
  return r;
}
function Et(e) {
  return lt(524320, e);
}
function zi(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const r = ot, n = Mr, i = ne, s = M;
    ai(!0), Qe(null);
    try {
      t.call(null);
    } catch (a) {
      Yr(a, e.parent);
    } finally {
      ai(r, n), hn(i), Qe(s);
    }
  }
}
function $n(e, t = !1) {
  var r = e.first;
  for (e.first = e.last = null; r !== null; ) {
    var n = r.next;
    (r.f & 64) !== 0 ? Hi(r) : ze(r, t), r = n;
  }
}
function ll(e) {
  for (var t = e.first; t !== null; ) {
    var r = t.next;
    (t.f & 64) !== 0 ? (In(t), Hi(t)) : (t.f & 32) === 0 && ze(t), t = r;
  }
}
function Hi(e) {
  e.parent = e.prev = e.next = null, qa(e);
}
function ze(e, t = !0) {
  var r = !1;
  (t || (e.f & 262144) !== 0) && e.nodes !== null && e.nodes.end !== null && (ol(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), r = !0), e.f |= 33554432, $n(e, t && !r), Mn(e);
  var n = e.nodes && e.nodes.t;
  if (n !== null)
    for (const s of n)
      s.stop();
  zi(e), e.f ^= 33554432, e.f |= 16384;
  var i = e.parent;
  i !== null && i.first !== null && In(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function ol(e, t) {
  for (; e !== null; ) {
    var r = e === t ? null : /* @__PURE__ */ et(e);
    zn(
      /** @type {ChildNode} */
      e
    ), e = r;
  }
}
function In(e) {
  var t = e.parent, r = e.prev, n = e.next;
  r !== null && (r.next = n), n !== null && (n.prev = r), t !== null && (t.first === e && (t.first = n), t.last === e && (t.last = r));
}
function Vt(e, t, r = !0) {
  var n = [];
  e.f |= 256, Ui(e, n, !0);
  var i = () => {
    r && ze(e), t && t();
  }, s = n.length;
  if (s > 0) {
    var a = ne, l = () => {
      if (!--s) {
        var o = ne;
        try {
          a && (a.derived_cache.clear(), hn(a)), i();
        } finally {
          a && hn(o);
        }
      }
    };
    for (var f of n)
      f.out(l);
  } else
    i();
}
function Ui(e, t, r) {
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
        Ui(i, t, a ? r : !1);
      }
      i = s;
    }
  }
}
function Ar(e) {
  e.f &= -257, Gi(e, !0);
}
function Gi(e, t) {
  if ((e.f & 256) === 0 && (e.f & 8192) !== 0) {
    e.f ^= 8192;
    var r = Dn;
    ((e.f & 1024) === 0 || r) && Ke.ensure().schedule(e, 4096);
    for (var n = e.first; n !== null; ) {
      var i = n.next, s = (n.f & 65536) !== 0 || (n.f & 32) !== 0;
      Gi(n, s ? t : !1), n = i;
    }
    var a = e.nodes && e.nodes.t;
    if (a !== null)
      for (const l of a)
        (l.is_global || t) && l.in();
  }
}
function qi(e, t) {
  if (e.nodes)
    for (var r = e.nodes.start, n = e.nodes.end; r !== null; ) {
      var i = r === n ? null : /* @__PURE__ */ et(r);
      at(t, r), r = i;
    }
}
let si = !1;
function ul() {
  si || (si = !0, Ol(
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
            t[Er]?.();
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function fl(e) {
  var t = M, r = G;
  Qe(null), wt(null);
  try {
    return e();
  } finally {
    Qe(t), wt(r);
  }
}
function dl(e, t, r, n = r) {
  e.addEventListener(t, () => fl(r));
  const i = (
    /** @type {any} */
    e[Er]
  );
  i ? e[Er] = () => {
    i(), n(!0);
  } : e[Er] = () => n(!0), ul();
}
let ot = !1, Mr = 0;
function ai(e, t = ir) {
  ot = e, Mr = t;
}
let Ki = { v: void 0, wv: 0, e: !1, assigned: !1 }, M = null, qe = !1;
function Qe(e) {
  M = e;
}
let G = null;
function wt(e) {
  G = e;
}
let Je = null;
function ji(e) {
  M !== null && ((M.f & 2097152) !== 0 || (M.f & 2) !== 0) && (Je ??= /* @__PURE__ */ new Set()).add(e);
}
let ie = null, $e = 0, Pt = null, Me = null;
function cl(e) {
  Me = e;
}
let ir = 1, St = 0, kt = St;
function li(e) {
  kt = e;
}
let Xe = 0, Ve = null, sr = 0;
function Ln() {
  Xe !== 0 && (Ve?.clear(), sr++);
}
function vl() {
  Xe = 0, Ve = null;
}
function _l(e) {
  if (Ve !== null) {
    var t = Ve.get(e);
    if (t && t.entry.wv === t.wv) return t.entry;
  }
}
function hl(e, t, r) {
  Ve !== null && r === sr && Ve.set(e, { entry: t, wv: t.wv });
}
function Yn(e = !1) {
  return e || Ln(), ++ir;
}
function Wi(e) {
  return j === null ? (nr(e), e.wv) : (e.f & 2) !== 0 ? Cr(
    /** @type {Derived} */
    e
  ).wv : (j.get(e) ?? e).wv;
}
function Fr(e, t) {
  if (e !== null) {
    Xe !== 0 && j !== null && (Xe += t.length, Xe > 1e5 && (Ve ??= /* @__PURE__ */ new Map()));
    for (var r = 0; r < t.length; r++)
      if (Wi(e[r]) !== t[r]) return !1;
  }
  return !0;
}
function Bn(e, t, r = null) {
  if (e !== null)
    for (var n = 0; n < e.length; n++) {
      var i = e[n];
      if ((i.f & 2) === 0) {
        if (Wi(i) > t) return !0;
        continue;
      }
      var s = (
        /** @type {Derived} */
        i
      );
      if (j === null ? nr(
        /** @type {Derived} */
        i
      ) : s = Cr(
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
function Zi(e) {
  return (e.f & 4194320) !== 0 && Ce?.get_record(e) || e;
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
    var r = Zi(e), n = r.deps, i = r.dv;
    if (i === null) return !0;
    if (j === null) {
      var s = Xe !== 0, a = sr;
      if (s && (Xe += i.length, Xe > 1e5 && (Ve ??= /* @__PURE__ */ new Map(), (t & 512) === 0 && Ve.get(
        /** @type {Derived} */
        e
      ) === null)))
        return !1;
      for (var l = 0, f = i.length; l < f; l++) {
        var o = (
          /** @type {Value[]} */
          n[l]
        );
        if (nr(o), o.wv !== i[l]) return !0;
      }
      s && (t & 514) === 2 && a === sr && Ve?.set(
        /** @type {Derived} */
        e,
        null
      );
    } else if (!Fr(n, i))
      return !0;
  }
  return (t & 512) !== 0 && Fe(e, 1024), !1;
}
function Ji(e, t, r) {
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
        r.add(l), Ji(l, t, r);
      } else t === a && Ke.ensure().schedule(t, i);
    }
}
let Yt = null;
function oi({ deps: e, dv: t }) {
  return t === null || t.some((r, n) => (
    /** @type {Value[]} */
    e[n].wv !== r
  ));
}
function pl(e) {
  return (e & 4194304) === 0 && (e & 32784) !== 32784 ? !1 : Ce !== null && Ce === te;
}
function Xi(e) {
  var t = ie, r = $e, n = Pt, i = Me, s = M, a = Je, l = Le, f = qe, o = kt, u = e.f;
  ie = /** @type {null | Value[]} */
  null, $e = 0, Pt = null, Me = null, M = (u & 96) === 0 ? e : null, Je = null, Rr(e.ctx), qe = !1, kt = ++St;
  var c = Yt;
  Yt = null;
  try {
    e.f |= 2097152;
    var p = (
      /** @type {Function} */
      e.fn
    ), E = p();
    if (e.f |= 32768, ui(e, u, E, !1), Oi() && Me !== null && !qe && // bail out if the effect didn't read anything
    (ie !== null || $e > 0) && (e.f & 6146) === 0)
      for (var x = 0; x < /** @type {Source[]} */
      Me.length; x++)
        Ji(
          Me[x],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if (St++, s.deps !== null)
        for (let _ = 0; _ < r; _ += 1)
          s.deps[_].rv = St;
      if (t !== null)
        for (const _ of t)
          _.rv = St;
      Me !== null && (i === null ? i = Me : i.push(.../** @type {Source[]} */
      Me));
    }
    return E;
  } catch (_) {
    var $ = _;
    try {
      $ = Ca(_);
    } finally {
      ui(e, u, $, $ === _);
    }
    return $;
  } finally {
    Yt?.signal, e.f ^= 2097152, ie = t, $e = r, Pt = n, Me = i, M = s, Je = a, Rr(l), qe = f, kt = o, Yt = c;
  }
}
function ui(e, t, r, n) {
  var i = e.deps, s = $e + (ie === null ? 0 : ie.length), a = e.dv;
  if ((e.f & 16384) === 0) {
    if ((t & 2) !== 0 && ot) {
      for (var l = 0, f = 0; f < s; f++) {
        var o = f < $e ? (
          /** @type {Value[]} */
          i[f]
        ) : (
          /** @type {Value[]} */
          ie[f - $e]
        );
        l = Math.max(l, as(o));
      }
      Ki = {
        v: r,
        wv: l,
        e: n,
        assigned: (t & 67108864) !== 0
      };
      return;
    }
    if ((t & 2) !== 0 && j === null && pt !== null && pt.next !== null && es(
      /** @type {Derived} */
      e,
      t
    ), ie === null && j === null && a !== null && s === i?.length && e.edges === i && (t & 4194320) === 0) {
      for (var u = 0; u < s; u++) a[u] = i[u].wv;
      a.length !== s && (a.length = s), (t & 2) !== 0 && Qi(
        /** @type {Derived} */
        e,
        r,
        n
      );
      return;
    }
    El(e, t, s, r, n);
  }
}
function Qi(e, t, r) {
  var n = e.f & -67108865;
  (r || (n & 8388608) !== 0 || !e.equals(t)) && (e.v = t, e.wv = Yn(!0), n = r ? n | 8388608 : n & -8388609), e.f = n, fr(e);
}
function El(e, t, r, n, i) {
  var s = pl(t);
  if (j !== null && (t & 2) !== 0) {
    var a = j.get(
      /** @type {Derived} */
      e
    );
    a !== void 0 && a.wv !== /** @type {Derived} */
    e.wv && (s = !0);
  }
  var l = e.deps, f = l;
  (ie !== null || $e !== l?.length) && (f = $e === 0 ? ie : (
    /** @type {Value[]} */
    l.slice(0, $e).concat(ie ?? [])
  ));
  for (var o = !s && j === null && e.dv !== null ? e.dv : [], u = 0; u < r; u++) {
    var c = (
      /** @type {Value[]} */
      f[u]
    );
    o[u] = gl(c), j !== null && (t & 2) !== 0 && (o[u] !== c.wv || (c.f & 1026) === 2) && (s = !0);
  }
  o.length !== r && (o.length = r), !s && j !== null && (t & 2) !== 0 && es(
    /** @type {Derived} */
    e,
    t
  );
  var p = s || rs(e), E = tl() && (e.f & 512) !== 0, x = e.edges;
  if (s && x !== null) {
    if (ie !== null) {
      e.edges = x = x.slice();
      for (c of ie)
        Ht.call(x, c) || (x.push(c), E && (c.reactions ??= []).push(e));
    }
  } else if (!p && x === l) {
    if (x !== null)
      for (u = $e; u < x.length; u++) Sr(e, x[u]);
    if (E && ie !== null)
      for (c of ie) (c.reactions ??= []).push(e);
    e.edges = f;
  } else {
    var $ = new Set(f);
    if (p)
      for (var _ = pt; _ !== null; _ = _.next)
        for (c of _.records?.get(e)?.deps ?? []) $.add(c);
    var F = p ? Array.from($) : f;
    for (c of x ?? [])
      $.delete(c) || Sr(e, c);
    if (E)
      for (c of $) (c.reactions ??= []).push(e);
    e.edges = F;
  }
  if (s) {
    var R = (
      /** @type {Batch} */
      Ce
    );
    (R.records ??= /* @__PURE__ */ new Map()).set(
      e,
      (t & 2) !== 0 ? {
        deps: f,
        dv: o,
        v: n,
        e: i,
        wv: ml(
          /** @type {Derived} */
          e,
          R,
          n,
          i
        ),
        ac: Yt
      } : { deps: f, dv: o, ac: Yt }
    );
  } else
    e.deps = f, e.dv = o, (t & 2) !== 0 && (Qi(
      /** @type {Derived} */
      e,
      n,
      i
    ), Ce?.records?.delete(e));
}
function es(e, t) {
  var r = e.dv;
  if (
    // no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
    !(r === null || r.length === 0 || // an assigned value isn't a run, see `get_view`
    (t & 67108864) !== 0)
  )
    for (var n, i = pt; i !== null; i = i.next)
      i !== Ce && !i.records?.has(e) && (n ??= {
        deps: e.deps,
        dv: r.slice(),
        v: e.v,
        wv: e.wv,
        e: (t & 8388608) !== 0
      }, (i.records ??= /* @__PURE__ */ new Map()).set(e, n));
}
function gl(e) {
  if (j === null) return e.wv;
  if ((e.f & 2) !== 0) {
    var t = (
      /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
      Ft
    ), r = t.get(
      /** @type {Derived} */
      e
    );
    return r !== void 0 ? r.wv : Pt?.get(
      /** @type {Derived} */
      e
    ) ?? -1;
  }
  return (j.get(e) ?? e).wv;
}
function ml(e, t, r, n) {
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
function ts(e, t) {
  if (e.deps = t.deps, e.dv = (e.f & 2) !== 0 ? t.dv.slice() : t.dv, (e.f & 2) !== 0) {
    var r = (
      /** @type {Derived} */
      e
    );
    r.v = t.v, r.wv = /** @type {number} */
    t.wv, r.f = (t.e ? r.f | 8388608 : r.f & -8388609) & -67108865, fr(r);
  }
  e.ac = t.ac ?? null, t.ac = null;
}
function rs(e) {
  for (var t = pt; t !== null; t = t.next)
    if (t.records?.has(e)) return !0;
  return !1;
}
function wl(e) {
  var t = e.edges, r = e.deps;
  if (!(t === r || rs(e))) {
    for (
      var n of
      /** @type {Value[]} */
      t
    )
      (r === null || !Ht.call(r, n)) && Sr(e, n);
    e.edges = r;
  }
}
function ns(e, t) {
  var r = e.reactions ??= [];
  Ht.call(r, t) || r.push(t);
}
function Sr(e, t) {
  let r = t.reactions;
  if (r !== null) {
    var n = Ea.call(r, e);
    if (n !== -1) {
      var i = r.length - 1;
      i === 0 ? r = t.reactions = null : (r[n] = r[i], r.pop());
    }
  }
  if (r === null && (t.f & 2) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (ie === null || !Ht.call(ie, t))) {
    var s = (
      /** @type {Derived} */
      t
    );
    (s.f & 512) !== 0 && (s.f ^= 512, Ft?.delete(s)), s.v !== Re && fr(s), Ha(s), Mn(s);
  }
}
function Mn(e) {
  var t = e.edges;
  if (t !== null)
    for (var r = 0; r < t.length; r++)
      Sr(e, t[r]);
}
function ar(e) {
  var t = e.f;
  if ((t & 16384) === 0) {
    Fe(e, 1024);
    var r = G;
    G = e;
    try {
      if ((t & 16777232) !== 0 ? ll(e) : $n(e), zi(e), (e.f & 16384) !== 0) return;
      var n = Xi(e);
      e.teardown = typeof n == "function" ? n : null, (t & 96) === 0 && (e.wv = ir);
      var i;
      Ai && Ia && (e.f & 2048) !== 0 && e.edges;
    } finally {
      G = r;
    }
  }
}
function d(e) {
  var t = e.f, r = (t & 2) !== 0, n = !1, i = null;
  if (M !== null && !qe) {
    var s = G !== null && (G.f & 16384) !== 0;
    if (!s && (Je === null || !Je.has(e))) {
      n = r && (e.f & 512) === 0 && (M.f & 512) !== 0;
      var a = M.deps;
      if ((M.f & 2097152) !== 0)
        e.rv < St && (e.rv = St, ie === null && a !== null && a[$e] === e ? $e++ : ie === null ? ie = [e] : ie.push(e));
      else {
        i = M;
        var l = M.edges;
        (l === null || !Ht.call(l, e)) && (M.edges = l === null ? [e] : [...l, e]), ns(e, M);
      }
    }
  }
  if (ot) {
    var f = ss(e);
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
        j === null ? nr(u) : o = Cr(u);
      } finally {
        vl();
      }
    } else j === null ? nr(u) : o = Cr(u);
    if (o !== void 0 && (u.f & 512) === 0 && M !== null && !qe && (M.f & 2097152) !== 0) {
      var p = (Pt ??= /* @__PURE__ */ new Map()).get(u);
      Pt.set(u, p === void 0 || p === o.wv ? o.wv : -1);
    }
    n && !c && (Bi(u), is(u));
  } else j !== null && (o = j.get(e));
  if (i !== null && bl(i, e, o === void 0 ? e.wv : o.wv), o !== void 0 && o !== e) {
    if (o.e) throw o.v;
    return o.v;
  }
  if ((e.f & 8388608) !== 0)
    throw e.v;
  return e.v;
}
function bl(e, t, r) {
  var n = Zi(e), i = n.deps;
  n.dv !== null && (i === null || !Ht.call(i, t)) && (n.deps = i === null ? [t] : [...i, t], n.dv.push(r));
}
function is(e) {
  if (e.f |= 512, e.edges !== null)
    for (const t of e.edges)
      ns(t, e), (t.f & 2) !== 0 && (t.f & 512) === 0 && (Bi(
        /** @type {Derived} */
        t
      ), is(
        /** @type {Derived} */
        t
      ));
}
function ss(e) {
  var t = e.wv > Mr ? void 0 : ne?.reverted_values.get(e);
  if ((e.f & 2) === 0) return t;
  var r = (
    /** @type {Derived} */
    e
  ), n = (ne ?? Nr()).derived_cache, i = n.get(r);
  if (i !== void 0) return i;
  var s = t ?? j?.get(r), a = s === void 0 ? (r.f & 67108864) !== 0 : s.assigned, l = s === void 0 && !a ? r.dv : null, f = r.deps ?? [], o = a || l !== null, u = l?.length ?? f.length;
  s ??= {
    v: r.v,
    wv: r.wv,
    e: (r.f & 8388608) !== 0,
    assigned: (r.f & 67108864) !== 0
  };
  for (var c = 0; o && c < u; c++) {
    var p = as(f[c]);
    o = l === null ? p <= s.wv : p === l[c];
  }
  return o ? i = s : (Pr(r), i = Ki, s.wv < i.wv && !s.e && !i.e && r.equals.call(s, i.v) && (i.wv = s.wv)), n.set(r, i), i;
}
function as(e) {
  return (ss(e) ?? j?.get(e) ?? e).wv;
}
function Tl(e) {
  var t = qe;
  try {
    return qe = !0, e();
  } finally {
    qe = t;
  }
}
function en(e) {
  return (j?.get(e) ?? e).v;
}
function fi(e) {
  var t = ot && e.wv <= Mr ? ne?.reverted_values.get(e) : void 0;
  return (t ?? j?.get(e) ?? e).v;
}
function We(e) {
  if (typeof e != "object" || e === null || Wt in e || Ci in e)
    return e;
  const t = Fi(e);
  if (t !== ma && t !== wa)
    return e;
  var r = /* @__PURE__ */ new Map(), n = Ir(e), i = /* @__PURE__ */ K(0), s = kt, a = (f) => {
    if (kt === s)
      return f();
    var o = M, u = kt;
    Qe(null), li(s);
    var c = f();
    return Qe(o), li(u), c;
  };
  n && r.set("length", /* @__PURE__ */ K(
    /** @type {any[]} */
    e.length
  ));
  var l = (f, o) => a(() => {
    var u = o?.writable ? o.value : Re, c = /* @__PURE__ */ K(u);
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
        (!("value" in u) || u.configurable === !1 || u.enumerable === !1 || u.writable === !1) && Sa(), Zt(i);
        var c = r.get(o);
        return c === void 0 ? a(() => {
          var p = /* @__PURE__ */ K(u.value);
          return r.set(o, p), p;
        }) : dt(c, u.value, !0), !0;
      },
      deleteProperty(f, o) {
        Zt(i);
        var u = r.get(o);
        return u === void 0 && o in f && (u = l(o, ct(f, o)), r.set(o, u)), u !== void 0 && (dt(u, Re), ti(i)), !0;
      },
      get(f, o, u) {
        if (o === Wt)
          return e;
        var c = r.get(o), p = o in f;
        if (c === void 0 && (!p || ct(f, o)?.writable) && (c = a(() => {
          var x = We(p ? f[o] : Re), $ = /* @__PURE__ */ K(x);
          return $;
        }), r.set(o, c)), c !== void 0) {
          var E = d(c);
          return E === Re ? void 0 : E;
        }
        return Reflect.get(f, o, u);
      },
      getOwnPropertyDescriptor(f, o) {
        this.has?.(f, o);
        var u = Reflect.getOwnPropertyDescriptor(f, o), c = r.get(o);
        if (c !== void 0) {
          var p = d(c);
          if (p === Re)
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
        if (o === Wt)
          return !0;
        var u = r.get(o), c = u === void 0 && Reflect.has(f, o);
        if (u !== void 0 || (G !== null || M !== null) && (!c || ct(f, o)?.writable)) {
          u === void 0 && (u = a(() => {
            var E = c ? We(f[o]) : Re, x = /* @__PURE__ */ K(E);
            return x;
          }), r.set(o, u));
          var p = d(u);
          return p !== Re;
        }
        return c;
      },
      set(f, o, u, c) {
        Zt(i);
        var p = r.get(o), E = o in f;
        if (n && o === "length")
          for (var x = u; x < en(
            /** @type {Source<number>} */
            p
          ); x += 1) {
            var $ = r.get(x + "");
            $ === void 0 && x in f && ($ = l(x + "", ct(f, x)), r.set(x + "", $)), $ !== void 0 && dt($, Re);
          }
        var _ = ct(f, o);
        if (p === void 0)
          (!E || _?.writable) && (p = l(o, _), dt(p, We(u)), r.set(o, p));
        else {
          E = en(p) !== Re;
          var F = a(() => We(u));
          dt(p, F);
        }
        if (_?.set && _.set.call(c, u), !E) {
          if (n && typeof o == "string") {
            var R = (
              /** @type {Source<number>} */
              r.get("length")
            ), D = Number(o);
            Number.isInteger(D) && D >= en(R) && dt(R, D + 1);
          }
          ti(i);
        }
        return !0;
      },
      ownKeys(f) {
        d(i);
        var o = Reflect.ownKeys(f).filter((p) => {
          var E = r.get(p);
          return E === void 0 || fi(E) !== Re;
        });
        for (var [u, c] of r)
          fi(c) !== Re && !(u in f) && o.push(u);
        return o;
      },
      setPrototypeOf() {
        ka();
      }
    }
  );
}
function di(e) {
  try {
    if (e !== null && typeof e == "object" && Wt in e)
      return e[Wt];
  } catch {
  }
  return e;
}
function ls(e, t) {
  return Object.is(di(e), di(t));
}
var ci, os = Si, us = Si;
function Rl() {
  if (ci === void 0) {
    ci = window;
    var e = Element.prototype, t = Node.prototype, r = Text.prototype;
    os = ct(t, "firstChild").get, us = ct(t, "nextSibling").get, Qn(e) && (e[fn] = void 0, e[xi] = null, e[dn] = void 0, e.__e = void 0), Qn(r) && (r[cn] = void 0);
  }
}
function Cl(e) {
  return document.createTextNode(e);
}
function lr() {
  return document.createTextNode("");
}
function zt() {
  return document.createTextNode("");
}
// @__NO_SIDE_EFFECTS__
function bt(e) {
  return (
    /** @type {TemplateNode | null} */
    os.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function et(e) {
  return (
    /** @type {TemplateNode | null} */
    us.call(e)
  );
}
function m(e, t) {
  if (!L)
    return /* @__PURE__ */ bt(e);
  var r = /* @__PURE__ */ bt(Y);
  if (r === null)
    r = /** @type {TemplateNode} */
    at(Y, lr());
  else if (t && tt(r) !== or) {
    var n = lr();
    return Tt(r, n), Ie(n), n;
  }
  return t && Vr(
    /** @type {Text} */
    r
  ), Ie(r), r;
}
function Ge(e, t = !1) {
  if (!L) {
    var r = /* @__PURE__ */ bt(e);
    return yl(r) && Ot(r) === "" ? /* @__PURE__ */ et(r) : r;
  }
  if (t) {
    if (tt(Y) !== or) {
      var n = lr();
      return Y && Tt(Y, n), Ie(n), n;
    }
    Vr(
      /** @type {Text} */
      Y
    );
  }
  return Y;
}
function T(e, t = !1) {
  if (!L)
    return /* @__PURE__ */ bt(e);
  var r = m(e, t);
  return h(e), r;
}
function v(e, t = 1, r = !1) {
  let n = L ? Y : e;
  for (var i; t--; )
    i = n, n = /** @type {TemplateNode} */
    /* @__PURE__ */ et(n);
  if (!L)
    return n;
  if (r) {
    if (tt(n) !== or) {
      var s = lr();
      return n === null ? i && Nl(i, s) : Tt(n, s), Ie(s), s;
    }
    Vr(
      /** @type {Text} */
      n
    );
  }
  return Ie(n), n;
}
function fs(e) {
  e.textContent = "";
}
function ds() {
  if (vt === null) return !1;
  var e = (
    /** @type {Effect} */
    G.f
  );
  return (e & 32768) !== 0;
}
function cs(e, t, r) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElement(e)
  );
}
function kr() {
  return document.createDocumentFragment();
}
function xl(e = "") {
  return document.createComment(e);
}
function vs(e, t, r = "") {
  if (t.startsWith("xlink:")) {
    e.setAttributeNS("http://www.w3.org/1999/xlink", t, r);
    return;
  }
  return e.setAttribute(t, r);
}
function Vr(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && tt(t) === or; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
function yl(e) {
  return e instanceof Comment;
}
function tt(e) {
  if (e != null)
    return e.nodeType;
}
function Vn(e) {
  return e.nodeName;
}
function _s(e) {
  return (
    /** @type {TemplateNode | null} */
    e.lastChild
  );
}
function hs(e) {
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
function Nl(e, t) {
  e.after(t);
}
function zn(e) {
  e.remove();
}
function Dl(e, t) {
  return (
    /** @type {ChildNode} */
    e.removeChild(t)
  );
}
function Al(e, t) {
  e.nodeValue = t;
}
function Ot(e) {
  return e.nodeValue;
}
function zr(e, t) {
  return e.getAttribute(t);
}
function Hr(e, t) {
  e.removeAttribute(t);
}
function Fl(e, t) {
  return e.hasAttribute(t);
}
function Sl(e, t) {
  e.innerHTML = t;
}
function kl(e, t) {
  return document.importNode(e, t);
}
function Ol(e, t, r, n) {
  e.addEventListener(t, r, n);
}
function $l(e, t, r, n) {
  e.style.setProperty(t, r, n);
}
function Il(e, t) {
  e.style.removeProperty(t);
}
function Ll(e, t) {
  e.style.cssText = t;
}
function Yl(e, t, r) {
  e.classList.toggle(t, r);
}
Rl();
const Bl = "5";
typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(Bl);
const Pl = ":host{display:block}.bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.bar.start{justify-content:flex-start;gap:8px}.tabs{display:flex;gap:6px;flex-wrap:wrap}.tab{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid transparent;background:transparent;color:var(--nx-muted, #697584);font:inherit;cursor:pointer}.tab:hover{color:var(--nx-ink, #18222e)}.tab.active{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);font-weight:600}.panel{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px}h2,h3{margin:0 0 10px;font-size:1.05rem}.detail-title{font-size:1.2rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:14px}.card{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);display:flex;flex-direction:column;gap:2px;color:var(--nx-muted, #697584)}.num{font-size:1.8rem;font-weight:700;color:var(--nx-ink, #18222e)}.kv{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:6px 18px;margin:0}.kv dt{color:var(--nx-muted, #697584)}.kv dd{margin:0;overflow-wrap:anywhere}.mono{font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.9em}.muted{color:var(--nx-muted, #697584)}.small{font-size:.85em;margin:8px 0 0}.list{margin:0;padding-left:18px}.badge{display:inline-block;padding:2px 10px;border-radius:99px;font-size:.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e)}.badge.ok{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854)}.badge.warn{background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117)}.badge.bad{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e)}.meters{display:grid;gap:14px;margin-bottom:14px}.meter{height:10px;border-radius:99px;background:var(--nx-line, #e2e7ec);overflow:hidden;margin-top:4px}.meter span{display:block;height:100%;background:var(--nx-accent, #286854)}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top}th{color:var(--nx-muted, #697584);font-weight:600;font-size:.85rem}.link{background:none;border:0;padding:0;min-height:28px;font:inherit;font-weight:600;color:var(--nx-accent, #286854);cursor:pointer;text-align:left}.link:hover{text-decoration:underline}.alert{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px}.alert p{margin:0 0 8px}.btn{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer}.btn:hover{border-color:var(--nx-accent, #286854)}.btn:focus-visible,.tab:focus-visible,.link:focus-visible,select:focus-visible,.log:focus-visible{outline:2px solid var(--nx-accent, #286854);outline-offset:2px}.tail{display:flex;align-items:center;gap:8px;color:var(--nx-muted, #697584)}select{min-height:36px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;padding:0 8px}.log{margin:10px 0 0;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--nx-bg, #f5f6f8);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius-sm, 8px);padding:12px;font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.85rem}";
let Gt = null;
function Ml(e) {
  e && (Gt || (Gt = new CSSStyleSheet(), Gt.replaceSync(Pl)), e.adoptedStyleSheets.includes(Gt) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, Gt]));
}
function Vl(e) {
  return class extends e {
    constructor() {
      super(), Ml(this.$$shadowRoot ?? this.shadowRoot);
    }
  };
}
const zl = ["touchstart", "touchmove"];
function Hl(e) {
  return zl.includes(e);
}
const Kt = /* @__PURE__ */ Symbol("events"), tn = /* @__PURE__ */ Symbol("propagation stopped at"), ps = /* @__PURE__ */ new Set(), mn = /* @__PURE__ */ new Set();
function _t(e, t, r) {
  (t[Kt] ??= {})[e] = r;
}
function Es(e) {
  for (var t = 0; t < e.length; t++)
    ps.add(e[t]);
  for (var r of mn)
    r(e);
}
const hr = /* @__PURE__ */ new Map();
function Ul(e) {
  var t = /* @__PURE__ */ new Set(), r = (n) => {
    for (var i = 0; i < n.length; i++) {
      var s = n[i];
      if (!t.has(s)) {
        t.add(s);
        var a = Hl(s);
        for (const o of [e, document]) {
          var l = hr.get(o);
          l === void 0 && (l = /* @__PURE__ */ new Map(), hr.set(o, l));
          var f = l.get(s);
          f === void 0 ? (o.addEventListener(s, vi, { passive: a }), l.set(s, 1)) : l.set(s, f + 1);
        }
      }
    }
  };
  return r(Lr(ps)), mn.add(r), () => {
    for (var n of t)
      for (const a of [e, document]) {
        var i = (
          /** @type {Map<string, number>} */
          hr.get(a)
        ), s = (
          /** @type {number} */
          i.get(n)
        );
        --s == 0 ? (a.removeEventListener(n, vi), i.delete(n), i.size === 0 && hr.delete(a)) : i.set(n, s);
      }
    mn.delete(r);
  };
}
let rn = null, nn = !1;
function vi(e) {
  var t = this, r = e.cancelBubble;
  if (!(r && e[tn] === t)) {
    r || delete e[tn];
    var n = (
      /** @type {Node} */
      t.ownerDocument
    ), i = e.type, s = e.composedPath?.() || [], a = (
      /** @type {null | Element} */
      s[0] || e.target
    );
    rn = e, nn || (nn = !0, setTimeout(() => {
      nn = !1, rn = null;
    }));
    var l = 0, f = rn === e && e[Kt];
    if (f) {
      var o = s.indexOf(f);
      if (o !== -1 && (t === document || t === /** @type {any} */
      window)) {
        e[Kt] = t;
        return;
      }
      var u = s.indexOf(t);
      if (u === -1)
        return;
      o <= u && (l = o);
    }
    if (a = /** @type {Element} */
    s[l] || e.target, a !== t) {
      rr(e, "currentTarget", {
        configurable: !0,
        get() {
          return a || n;
        }
      });
      var c = M, p = G;
      Qe(null), wt(null);
      try {
        for (var E, x = []; a !== null && a !== t; ) {
          try {
            var $ = a[Kt]?.[i];
            $ != null && (!/** @type {any} */
            a.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e.target === a) && $.call(a, e);
          } catch (_) {
            E ? x.push(_) : E = _;
          }
          if (e.cancelBubble) {
            r || (e[tn] = t);
            break;
          }
          l++, a = l < s.length ? (
            /** @type {Element} */
            s[l]
          ) : null;
        }
        if (E) {
          for (let _ of x)
            queueMicrotask(() => {
              throw _;
            });
          throw E;
        }
      } finally {
        a = null, e[Kt] = t, delete e.currentTarget, Qe(c), wt(p);
      }
    }
  }
}
const Gl = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function ql(e) {
  return (
    /** @type {string} */
    Gl?.createHTML(e) ?? e
  );
}
function Kl(e) {
  var t = cs("template");
  return Sl(t, ql(e.replaceAll("<!>", "<!---->"))), t.content;
}
function gt(e, t) {
  var r = (
    /** @type {Effect} */
    G
  );
  r.nodes === null && (r.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function C(e, t) {
  var r = (t & ca) !== 0, n, i = !e.startsWith("<!>");
  return () => {
    if (L)
      return gt(Y, null), Y;
    n === void 0 && (n = Kl(i ? e : "<!>" + e), r || (n = /** @type {TemplateNode} */
    /* @__PURE__ */ bt(n)));
    var s = (
      /** @type {TemplateNode} */
      kl(n, !0)
    );
    if (r) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ bt(s)
      ), l = (
        /** @type {TemplateNode} */
        _s(s)
      );
      gt(a, l);
    } else
      gt(s, s);
    return s;
  };
}
function wn(e = "") {
  if (!L) {
    var t = Cl(e + "");
    return gt(t, t), t;
  }
  var r = Y;
  return tt(r) !== or ? (Tt(r, r = lr()), Ie(r)) : Vr(
    /** @type {Text} */
    r
  ), gt(r, r), r;
}
function sn() {
  if (L)
    return gt(Y, null), Y;
  var e = kr(), t = xl(""), r = zt();
  return at(e, t), at(e, r), gt(t, r), e;
}
function g(e, t) {
  if (L) {
    var r = (
      /** @type {Effect & { nodes: EffectNodes }} */
      G
    );
    ((r.f & 32768) === 0 || r.nodes.end === null) && (r.nodes.end = Y), $r();
    return;
  }
  e !== null && Tt(
    e,
    /** @type {Node} */
    t
  );
}
var jl = 589824;
class Wl {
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
  #r = L ? Y : null;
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
        G
      );
      a.b = this, a.f |= 128, n(s);
    }, this.parent = /** @type {Effect} */
    G.b, this.transform_error = i ?? this.parent?.transform_error ?? ((s) => s), this.#s = On(() => {
      if (L) {
        const s = Nn(
          /** @type {TemplateNode} */
          this.#r
        );
        if ($r(), s.startsWith(vn)) {
          const l = JSON.parse(s.slice(vn.length));
          this.#d(l);
        } else
          this.#v();
      } else
        this.#p();
    }, jl), L && (this.#e = Y);
  }
  #v() {
    var t = L;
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
    kn(i), r && (this.#l = Et(() => {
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
          pa();
          return;
        }
        r = !0, n && $a(), this.#l !== null && Vt(this.#l, () => {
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
      const n = Dn ? this.#t.pending : void 0;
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
    var r = G, n = M, i = Le;
    wt(this.#s), Qe(this.#s), Rr(this.#s.ctx);
    try {
      return Ke.ensure(), t();
    } finally {
      wt(r), Qe(n), Rr(i);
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
    this.is_pending = !1, this.#n && Vt(this.#n, () => {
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
function w(e, t) {
  var r = t == null ? "" : typeof t == "object" ? `${t}` : t;
  r !== /** @type {any} */
  (e[cn] ??= Ot(e)) && (e[cn] = r, Al(e, `${r}`));
}
function gs(e, t) {
  return ms(e, t);
}
function Zl(e, t) {
  t.intro = t.intro ?? !1;
  const r = t.target, n = L, i = Y;
  try {
    for (var s = /* @__PURE__ */ bt(r); s && (tt(s) !== ur || Ot(s) !== Ni); )
      s = /* @__PURE__ */ et(s);
    if (!s)
      throw mt;
    Ze(!0), Ie(
      /** @type {Comment} */
      s
    );
    const a = ms(e, { ...t, anchor: s });
    return Ze(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== mt && console.warn("Failed to hydrate: ", a), t.recover === !1 && Fa(), fs(r), Ze(!1), gs(e, t);
  } finally {
    Ze(n), Ie(i);
  }
}
function ms(e, t) {
  return Jl(e, t);
}
function Jl(e, { target: t, anchor: r, props: n = {}, events: i, context: s, intro: a = !0, transformError: l, renderer: f }) {
  var o = void 0, u = il(() => {
    var c = r ?? /** @type {Text} */
    at(
      /** @type {Node} */
      t,
      zt()
    );
    new Wl(
      /** @type {TemplateNode} */
      c,
      {
        pending: () => {
        }
      },
      (E) => {
        Fn({});
        var x = (
          /** @type {ComponentContext} */
          Le
        );
        if (s && (x.c = s), i && (n.$$events = i), L && gt(
          /** @type {TemplateNode} */
          E,
          null
        ), o = e(E, n) || ki(), L && (G.nodes.end = Y, Y === null || tt(Y) !== ur || Ot(Y) !== yn))
          throw Or(), mt;
        Sn();
      },
      l
    );
    var p = f ? null : Ul(
      /** @type {EventTarget} */
      t
    );
    return () => {
      if (p?.(), c !== r) {
        var E = hs(
          /** @type {Node} */
          c
        );
        E && Dl(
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
function Xl(e, t) {
  const r = bn.get(e);
  return r ? (bn.delete(e), r(t)) : Promise.resolve();
}
class Ql {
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
        Ar(n), this.#i.delete(r);
      else {
        var i = this.#t.get(r);
        i && (Ar(i.effect), this.#r.set(r, i.effect), this.#t.delete(r), zn(
          /** @type {ChildNode} */
          _s(i.fragment)
        ), Tt(this.anchor, i.fragment), n = i.effect, n.f &= -33554433);
      }
      this.#l(t);
      for (const [s, a] of this.#r) {
        if (s === r || this.#i.has(s)) continue;
        const l = () => {
          if (Array.from(this.#e.values()).includes(s)) {
            var o = kr();
            qi(a, o), at(o, zt()), this.#t.set(s, { effect: a, fragment: o });
          } else
            ze(a);
          this.#i.delete(s), this.#r.delete(s);
        };
        this.#s || !n ? (this.#i.add(s), Vt(a, l, !1)) : l();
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
    ), i = ds();
    if (r && !this.#r.has(t) && !this.#t.has(t))
      if (i) {
        var s = kr(), a = zt();
        at(s, a);
        var l = Et(() => r(a));
        l.f |= 33554432, n.unskip_new_effect(l), this.#t.set(t, { effect: l, fragment: s });
      } else
        this.#r.set(
          t,
          Et(() => r(this.anchor))
        );
    if (this.#e.set(n, t), i) {
      for (const [o, u] of this.#r)
        o === t ? n.unskip_effect(u) : n.skip_effect(u);
      for (const [o, u] of this.#t)
        o === t ? n.unskip_effect(u.effect) : n.skip_effect(u.effect);
      n.oncommit(this.#n), n.ondiscard(this.#l);
    } else if (L && (this.anchor = Y), this.#n(n), n !== null && n.has_skipped_branches) {
      var f = this.#r.get(t);
      f !== void 0 && n.unskip_effect(f);
    }
  }
}
function Q(e, t, r = !1) {
  var n;
  L && (n = Y, $r());
  var i = new Ql(e), s = r ? 65536 : 0;
  function a(l, f) {
    if (L) {
      var o = Nn(
        /** @type {TemplateNode} */
        n
      );
      if (l !== parseInt(o.substring(1))) {
        var u = _n();
        Ie(u), i.anchor = u, Ze(!1), i.ensure(l, f), Ze(!0);
        return;
      }
    }
    i.ensure(l, f);
  }
  On(() => {
    var l = !1;
    t((f, o = 0) => {
      l = !0, a(o, f);
    }), l || a(-1, null);
  }, s);
}
const _i = [...` 	
\r\f \v\uFEFF`];
function eo(e, t, r) {
  var n = e == null ? "" : "" + e;
  if (t && (n = n ? n + " " + t : t), r) {
    for (var i of Object.keys(r))
      if (r[i])
        n = n ? n + " " + i : i;
      else if (n.length)
        for (var s = i.length, a = 0; (a = n.indexOf(i, a)) >= 0; ) {
          var l = a + s;
          (a === 0 || _i.includes(n[a - 1])) && (l === n.length || _i.includes(n[l])) ? n = (a === 0 ? "" : n.substring(0, a)) + n.substring(l + 1) : a = l;
        }
  }
  return n === "" ? null : n;
}
function hi(e, t = !1) {
  var r = t ? " !important;" : ";", n = "";
  for (var i of Object.keys(e)) {
    var s = e[i];
    s != null && s !== "" && (n += " " + i + ": " + s + r);
  }
  return n;
}
function to(e, t) {
  if (t) {
    var r = "", n, i;
    return Array.isArray(t) ? (n = t[0], i = t[1]) : n = t, n && (r += hi(n)), i && (r += hi(i, !0)), r = r.trim(), r === "" ? null : r;
  }
  return String(e);
}
function ht(e, t) {
  return t;
}
function ro(e, t, r) {
  for (var n = [], i = t.length, s, a = 0; a < i; a++) {
    let u = t[a];
    Vt(
      u,
      () => {
        if (s) {
          if (s.pending.delete(u), s.done.add(u), s.pending.size === 0) {
            var c = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            Tn(e, Lr(s.done)), c.delete(s), c.size === 0 && (e.outrogroups = null);
          }
        } else
          n.push(u);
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
      ), o = (
        /** @type {Element} */
        hs(f)
      );
      fs(o), at(o, f), e.items.clear();
    }
    Tn(e, t, !l);
  } else {
    s = {
      pending: new Set(t),
      done: new Set(n)
    };
    for (const u of n)
      s.pending.delete(u);
    (e.outrogroups ??= /* @__PURE__ */ new Set()).add(s);
  }
}
function ws(e) {
  var t = /* @__PURE__ */ new Set();
  for (const r of e.pending.values())
    for (const n of r)
      t.add(
        /** @type {EachItem} */
        e.items.get(n).e
      );
  return t;
}
function Tn(e, t, r = !0) {
  for (var n = e.pending.size > 0 ? ws(e) : void 0, i = 0; i < t.length; i++) {
    var s = t[i];
    if (n?.has(s)) {
      s.f |= 33554432;
      const a = kr();
      qi(s, a), s !== e.effect.last && (Ue(e, s.prev, s.next), Ue(e, e.effect.last, s), Ue(e, s, null));
    } else
      ze(t[i], r);
  }
}
function no(e, t) {
  if (e.outrogroups !== null) {
    for (const r of e.outrogroups)
      if (r.pending.has(t) || r.done.has(t)) return !0;
  }
  return !1;
}
var pi = /* @__PURE__ */ new WeakMap(), Ei = {};
function gi() {
  var e = pi.get(Ei);
  if (e) return e;
  var t = zt();
  return pi.set(Ei, t), t;
}
function Oe(e, t, r, n, i, s = null) {
  var a = e, l = /* @__PURE__ */ new Map(), f = (t & yi) !== 0;
  if (f) {
    var o = (
      /** @type {Element} */
      e
    );
    a = L ? Ie(/* @__PURE__ */ bt(o)) : (
      /** @type {Text} */
      at(o, zt())
    );
  }
  L && $r();
  var u = null, c = /* @__PURE__ */ Va(() => {
    var D = r();
    return (
      /** @type {V[]} */
      Ir(D) ? D : D == null ? [] : Lr(D)
    );
  }), p = /* @__PURE__ */ new Map(), E = !0;
  function x(D) {
    if ((R.effect.f & 16384) === 0) {
      R.pending.delete(D);
      var S = d(c);
      R.fallback = u, io(R, S, a, t, n), u !== null && (S.length === 0 ? (u.f & 33554432) === 0 ? Ar(u) : (u.f ^= 33554432, jt(u, null, a)) : Vt(u, () => {
        u = null;
      })), _();
    }
  }
  function $(D) {
    R.pending.delete(D), (R.effect.f & 16384) === 0 && _();
  }
  function _() {
    for (var D, S = R.effect.last; S !== null; ) {
      var U = S.prev;
      if ((S.f & 32) !== 0 && S !== u) {
        if ((S.f & 33554432) === 0) break;
        D ??= ws(R), !D.has(S) && !no(R, S) && ze(S);
      }
      S = U;
    }
  }
  var F = On(() => {
    var D = (
      /** @type {V[]} */
      d(c)
    ), S = D.length;
    let U = !1;
    if (L) {
      var re = Nn(a) === Di;
      re !== (S === 0) && (a = _n(), Ie(a), Ze(!1), U = !0);
    }
    for (var H = /* @__PURE__ */ new Set(), V = (
      /** @type {Batch} */
      te
    ), he = ds(), se = 0; se < S; se += 1) {
      L && tt(Y) === ur && Ot(Y) === yn && (a = /** @type {Comment} */
      Y, U = !0, Ze(!1));
      var ae = D[se], Ye = n(ae, se), ce = E ? null : l.get(Ye);
      ce ? (ce.v && yr(ce.v, ae), ce.i && yr(ce.i, se), he && V.unskip_effect(ce.e)) : (ce = so(
        l,
        E ? a : gi(),
        ae,
        Ye,
        se,
        i,
        t,
        r
      ), E || (ce.e.f |= 33554432, he && V.unskip_new_effect(ce.e)), l.set(Ye, ce)), H.add(Ye);
    }
    if (S === 0 && s && !u && (E ? u = Et(() => s(a)) : (u = Et(() => s(gi())), u.f |= 33554432, he && V.unskip_new_effect(u))), he && u !== null && (S === 0 ? V.unskip_effect(u) : V.skip_effect(u)), S > H.size && xa(), L && S > 0 && Ie(_n()), !E) {
      if (p.set(V, H), he) {
        for (const [pe, rt] of l)
          H.has(pe) || V.skip_effect(rt.e);
        V.oncommit(x), V.ondiscard($);
      } else if (x(V), V !== null && V.has_skipped_branches) {
        for (const pe of H) {
          var Be = l.get(pe);
          Be !== void 0 && V.unskip_effect(Be.e);
        }
        S === 0 && u !== null && V.unskip_effect(u);
      }
    }
    U && Ze(!0), d(c);
  }), R = { effect: F, flags: t, items: l, pending: p, outrogroups: null, fallback: u };
  E = !1, L && (a = Y);
}
function qt(e) {
  for (; e !== null && (e.f & 32) === 0; )
    e = e.next;
  return e;
}
function io(e, t, r, n, i) {
  var s = (n & fa) !== 0, a = t.length, l = e.items, f = qt(e.effect.first), o, u = null, c, p = [], E = [], x, $, _, F;
  if (s)
    for (F = 0; F < a; F += 1)
      x = t[F], $ = i(x, F), _ = /** @type {EachItem} */
      l.get($).e, (_.f & 33554432) === 0 && (_.nodes?.a?.measure(), (c ??= /* @__PURE__ */ new Set()).add(_));
  for (F = 0; F < a; F += 1) {
    if (x = t[F], $ = i(x, F), _ = /** @type {EachItem} */
    l.get($).e, e.outrogroups !== null)
      for (const ae of e.outrogroups)
        ae.pending.delete(_), ae.done.delete(_);
    if ((_.f & 8192) !== 0 && (Ar(_), s && (_.nodes?.a?.unfix(), (c ??= /* @__PURE__ */ new Set()).delete(_))), (_.f & 33554432) !== 0)
      if (_.f ^= 33554432, _ === f)
        jt(_, null, r);
      else {
        var R = u ? u.next : f;
        _ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), Ue(e, u, _), Ue(e, _, R), jt(_, R, r), u = _, p = [], E = [], f = qt(u.next);
        continue;
      }
    if (_ !== f) {
      if (o !== void 0 && o.has(_)) {
        if (p.length < E.length) {
          var D = E[0], S;
          u = D.prev;
          var U = p[0], re = p[p.length - 1];
          for (S = 0; S < p.length; S += 1)
            jt(p[S], D, r);
          for (S = 0; S < E.length; S += 1)
            o.delete(E[S]);
          Ue(e, U.prev, re.next), Ue(e, u, U), Ue(e, re, D), f = D, u = re, F -= 1, p = [], E = [];
        } else
          o.delete(_), jt(_, f, r), Ue(e, _.prev, _.next), Ue(e, _, u === null ? e.effect.first : u.next), Ue(e, u, _), u = _;
        continue;
      }
      for (p = [], E = []; f !== null && f !== _; )
        (o ??= /* @__PURE__ */ new Set()).add(f), E.push(f), f = qt(f.next);
      if (f === null)
        continue;
    }
    (_.f & 33554432) === 0 && p.push(_), u = _, f = qt(_.next);
  }
  if (e.outrogroups !== null) {
    for (const ae of e.outrogroups)
      ae.pending.size === 0 && (Tn(e, Lr(ae.done)), e.outrogroups?.delete(ae));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (f !== null || o !== void 0) {
    var H = [];
    if (o !== void 0)
      for (_ of o)
        (_.f & 8192) === 0 && H.push(_);
    for (; f !== null; )
      (f.f & 8192) === 0 && f !== e.fallback && H.push(f), f = qt(f.next);
    var V = H.length;
    if (V > 0) {
      var he = (n & yi) !== 0 && a === 0 ? r : null;
      if (s) {
        for (F = 0; F < V; F += 1) {
          var se = H[F].nodes?.a;
          se?.measure(), se?.capture_size();
        }
        for (F = 0; F < V; F += 1) H[F].nodes?.a?.set_position();
        for (F = 0; F < V; F += 1) H[F].nodes?.a?.set_transform();
      }
      ro(e, H, he);
    }
  }
  s && kn(() => {
    if (c !== void 0)
      for (_ of c)
        _.nodes?.a?.apply();
  });
}
function so(e, t, r, n, i, s, a, l) {
  var f = (a & oa) !== 0 ? (a & da) === 0 ? /* @__PURE__ */ Pi(r, !1, !1) : xr(r) : null, o = (a & ua) !== 0 ? xr(i) : null;
  return {
    v: f,
    i: o,
    e: Et(() => (s(t, f ?? r, o ?? i, l), () => {
      e.delete(n);
    }))
  };
}
function jt(e, t, r) {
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
function Rn(e, t, r, n, i, s) {
  var a = (
    /** @type {any} */
    e[fn]
  );
  if (L || a !== r || a === void 0 || // for edge case of `class={undefined}`
  // custom renderers only deal in attributes, so rather than toggling individual classes
  // (which would mean editing the `class` attribute), always set the whole thing
  An) {
    var l = eo(r, n, s);
    (!L || l !== zr(e, "class")) && (l == null ? Hr(e, "class") : e.className = l), e[fn] = r;
  } else if (s && i !== s)
    for (var f in s) {
      var o = !!s[f];
      (i == null || o !== !!i[f]) && Yl(
        /** @type {HTMLElement} */
        e,
        f,
        o
      );
    }
  return s;
}
function an(e, t = {}, r, n) {
  for (var i in r) {
    var s = r[i];
    t[i] !== s && (r[i] == null ? Il(
      /** @type {HTMLElement} */
      e,
      i
    ) : $l(
      /** @type {HTMLElement} */
      e,
      i,
      s,
      n
    ));
  }
}
function mi(e, t, r, n) {
  var i = (
    /** @type {any} */
    e[dn]
  );
  if (L || i !== t || An) {
    var s = to(t, n);
    (!L || s !== zr(e, "style")) && (s == null ? Hr(e, "style") : Ll(
      /** @type {HTMLElement} */
      e,
      s
    )), e[dn] = t;
  } else n && (Array.isArray(n) ? (an(e, r?.[0], n[0]), an(e, r?.[1], n[1], "important")) : an(e, r, n));
  return n;
}
function ao(e, t) {
  t ? Fl(e, "selected") || vs(e, "selected", "") : Hr(e, "selected");
}
function lo(e, t) {
  var r = e.__defaultValue, n = e.multiple, i = n ? r ?? [] : null;
  if (!(n && !Ir(i))) {
    e.selectedIndex;
    for (var s of e.options) {
      var a = Mt(s);
      ao(
        s,
        n ? (
          /** @type {any[]} */
          i.includes(a)
        ) : ls(a, r)
      );
    }
  }
}
function bs(e, t, r = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!Ir(t))
      return ha();
    for (var n of e.options)
      n.selected = t.includes(Mt(n));
    return;
  }
  for (n of e.options) {
    var i = Mt(n);
    if (ls(i, t)) {
      n.selected = !0;
      return;
    }
  }
  (!r || t !== void 0) && (e.selectedIndex = -1);
}
function oo(e) {
  var t = new MutationObserver((r) => {
    r.every(fo) || ("__defaultValue" in e && lo(e), "__value" in e && bs(e, e.__value));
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
  }), rl(() => {
    t.disconnect();
  });
}
function uo(e, t, r = t) {
  var n = /* @__PURE__ */ new WeakSet(), i = !0;
  dl(e, "change", (s) => {
    var a = s ? "[selected]" : ":checked", l;
    if (e.multiple)
      l = [].map.call(e.querySelectorAll(a), Mt);
    else {
      var f = e.querySelector(a) ?? // will fall back to first non-disabled option if no option is selected
      e.querySelector("option:not([disabled])");
      l = f && Mt(f);
    }
    r(l), e.__value = l, te !== null && n.add(te);
  }), sl(() => {
    var s = t();
    if (!(e === document.activeElement && n.has(
      /** @type {Batch} */
      Ce
    ))) {
      if (bs(e, s, i), i && s === void 0) {
        var a = e.querySelector(":checked");
        a !== null && (s = Mt(a), r(s));
      }
      e.__value = s, i = !1;
    }
  });
}
function Mt(e) {
  return "__value" in e ? e.__value : e.value;
}
function fo(e) {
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
const co = /* @__PURE__ */ Symbol("is custom element"), vo = /* @__PURE__ */ Symbol("is html"), _o = la ? "link" : "LINK";
function Cn(e, t, r, n) {
  var i = ho(e);
  if (!(L && (i[t] = zr(e, t), t === "src" || t === "srcset" || t === "href" && Vn(e) === _o))) {
    var s = i[t];
    s !== (i[t] = r) && (r == null ? Hr(e, t) : typeof r != "string" && po(e).has(t) ? e[t] = r : L && (typeof r == "number" || typeof r == "boolean") && s === String(r) || vs(e, t, r));
  }
}
function ho(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[xi] ??= {
      [co]: Vn(e).includes("-"),
      [vo]: e.namespaceURI === va
    }
  );
}
var wi = /* @__PURE__ */ new Map();
function po(e) {
  var t = zr(e, "is"), r = t || Vn(e), n = wi.get(r);
  if (n) return n;
  n = /* @__PURE__ */ new Set(), (!customElements || !(t || r.includes("-")) || customElements.get(t || r.toLowerCase())) && wi.set(r, n);
  for (var i, s = e, a = Element.prototype; a !== s; ) {
    i = ga(s);
    for (var l in i)
      i[l].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      l !== "innerHTML" && l !== "textContent" && l !== "innerText" && n.add(l);
    s = Fi(s);
  }
  return n;
}
function wr(e, t, r, n) {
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
  var o = /* @__PURE__ */ Br(f), u = (
    /** @type {Effect} */
    G
  );
  return (
    /** @type {() => V} */
    (function(c, p) {
      if (arguments.length > 0) {
        const E = p ? d(o) : c;
        return I(o, E), i !== void 0 && (i = E), c;
      }
      return (u.f & 16384) !== 0 ? o.v : d(o);
    })
  );
}
function Eo(e) {
  return new go(e);
}
class go {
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
          return l === aa ? !0 : (d(r.get(l) ?? n(l, Reflect.get(a, l))), Reflect.has(a, l));
        },
        set(a, l, f) {
          return I(r.get(l) ?? n(l, f), f), Reflect.set(a, l, f);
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
    this.#r = t.hydrate ? Zl(t.component, s) : gs(t.component, s), (!t?.props?.$$host || t.sync === !1) && er(), this.#e = i.$$events;
    for (const a of Object.keys(this.#r))
      a === "$set" || a === "$destroy" || a === "$on" || rr(this, a, {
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
      Xl(this.#r);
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
let Ts;
typeof HTMLElement == "function" && (Ts = class extends HTMLElement {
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
          const a = cs("slot");
          i !== "default" && (a.name = i), g(s, a);
        };
      };
      var e = t;
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const r = {}, n = mo(this);
      for (const i of this.$$s)
        i in n && (i === "default" && !this.$$d.children ? (this.$$d.children = t(i), r.default = !0) : r[i] = t(i));
      for (const i of this.attributes) {
        const s = this.$$g_p(i.name);
        s in this.$$d || (this.$$d[s] = br(s, i.value, this.$$p_d, "toProp"));
      }
      for (const i in this.$$p_d)
        !(i in this.$$d) && this[i] !== void 0 && (this.$$d[i] = this[i], delete this[i]);
      this.$$c = Eo({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: r,
          $$host: this
        }
      }), this.$$me = nl(() => {
        al(() => {
          this.$$r = !0;
          for (const i of Tr(this.$$c)) {
            if (!this.$$p_d[i]?.reflect) continue;
            this.$$d[i] = this.$$c[i];
            const s = br(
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
    return Tr(this.$$p_d).find(
      (t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e
    ) || e;
  }
});
function br(e, t, r, n) {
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
function mo(e) {
  const t = {};
  return e.childNodes.forEach((r) => {
    t[
      /** @type {Element} node */
      r.slot || "default"
    ] = !0;
  }), t;
}
function Rs(e, t, r, n, i, s) {
  let a = class extends Ts {
    constructor() {
      super(e, r, i), this.$$p_d = t;
    }
    static get observedAttributes() {
      return Tr(t).map(
        (l) => (t[l].attribute || l).toLowerCase()
      );
    }
  };
  return Tr(t).forEach((l) => {
    rr(a.prototype, l, {
      get() {
        return this.$$c && l in this.$$c ? this.$$c[l] : this.$$d[l];
      },
      set(f) {
        f = br(l, f, t), this.$$d[l] = f;
        var o = this.$$c;
        if (o) {
          var u = ct(o, l)?.get;
          u ? o[l] = f : o.$set({ [l]: f });
        }
      }
    });
  }), n.forEach((l) => {
    rr(a.prototype, l, {
      get() {
        return this.$$c?.[l];
      }
    });
  }), s && (a = s(a)), e.element = /** @type {any} */
  a, a;
}
class tr extends Error {
  constructor(t, r) {
    super(r), this.status = t;
  }
  status;
}
function wo(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) + (/[.!?]$/.test(e) ? "" : ".") : "";
}
const bo = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;
async function st(e, t, r) {
  if (!bo.test(e) || !t.startsWith("/"))
    throw new tr(0, "Die Adresse der Schnittstelle ist ungültig.");
  let n;
  try {
    n = await fetch(e + t, { method: "GET", credentials: "same-origin", signal: r });
  } catch (s) {
    throw r?.aborted ? s : new tr(0, "Keine Verbindung zum Server.");
  }
  let i = null;
  try {
    i = await n.json();
  } catch {
  }
  if (!n.ok) {
    const s = n.status === 401 ? "Die Sitzung ist abgelaufen. Bitte neu anmelden." : typeof i?.error == "string" && i.error ? i.error : `Fehler ${n.status}`;
    throw new tr(n.status, wo(s));
  }
  return i;
}
const Cs = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
function Dt(e) {
  if (e == null || !Number.isFinite(e) || e < 0) return "–";
  const t = ["B", "KiB", "MiB", "GiB", "TiB"];
  let r = e, n = 0;
  for (; r >= 1024 && n < t.length - 1; )
    r /= 1024, n++;
  return `${n === 0 ? String(Math.round(r)) : Cs.format(r)} ${t[n]}`;
}
function ln(e) {
  return e == null || !Number.isFinite(e) ? "–" : `${Cs.format(e)} %`;
}
function xn(e) {
  if (!e) return "–";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
}
function xs(e) {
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
function ys(e) {
  return e.publicPort ? `${e.ip ? e.ip + ":" : ""}${e.publicPort} → ${e.privatePort}/${e.type}` : `${e.privatePort}/${e.type}`;
}
const To = /(PASS|SECRET|TOKEN|KEY|CRED|AUTH|PRIVATE|COOKIE|SESSION|SIGNATURE|SALT|CERT)/i, Ro = /:\/\/[^/\s:@]+:[^/\s@]*@/, Co = "••••••••";
function xo(e) {
  const t = e.indexOf("="), r = t < 0 ? e : e.slice(0, t), n = t < 0 ? "" : e.slice(t + 1), i = To.test(r) || Ro.test(n);
  return { name: r, value: i && n !== "" ? Co : n, secret: i };
}
function bi(e) {
  return e == null || !Number.isFinite(e) ? 0 : Math.max(0, Math.min(100, e));
}
var on = /* @__PURE__ */ C('<p class="muted" role="status">Lädt …</p>'), Ti = /* @__PURE__ */ C('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), yo = /* @__PURE__ */ C('<span class="badge warn">Ja, voller Zugriff auf den Server</span>'), No = /* @__PURE__ */ C('<div class="meters"><div><div class="row"><span>Prozessor</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div> <div><div class="row"><span>Arbeitsspeicher</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div></div> <dl class="kv"><dt>Netzwerk empfangen</dt><dd> </dd> <dt>Netzwerk gesendet</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl> <p class="muted small">Wird alle 5 Sekunden aktualisiert.</p>', 1), Do = /* @__PURE__ */ C('<p class="alert" role="alert"> </p>'), Ao = /* @__PURE__ */ C('<section class="panel"><h3>Auslastung</h3> <!></section>'), Fo = /* @__PURE__ */ C('<p class="muted">Keine Ports veröffentlicht.</p>'), So = /* @__PURE__ */ C('<li class="mono"> </li>'), Ri = /* @__PURE__ */ C('<ul class="list"></ul>'), ko = /* @__PURE__ */ C('<p class="muted">Mit keinem Netzwerk verbunden.</p>'), Oo = /* @__PURE__ */ C('<span class="mono muted"> </span>'), $o = /* @__PURE__ */ C("<li> <!></li>"), Io = /* @__PURE__ */ C('<p class="muted">Keine Einhängungen.</p>'), Lo = /* @__PURE__ */ C('<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td></tr>'), Yo = /* @__PURE__ */ C('<div class="table-wrap"><table><thead><tr><th>Art</th><th>Quelle</th><th>Ziel im Container</th><th>Zugriff</th></tr></thead><tbody></tbody></table></div>'), Bo = /* @__PURE__ */ C('<p class="muted">Keine Umgebungsvariablen gesetzt.</p>'), Po = /* @__PURE__ */ C('<span class="badge muted">verborgen</span>'), Mo = /* @__PURE__ */ C('<dt class="mono"> </dt> <dd class="mono"> <!></dd>', 1), Vo = /* @__PURE__ */ C('<dl class="kv"></dl> <p class="muted small">Werte, die Zugangsdaten enthalten könnten, werden nie angezeigt.</p>', 1), zo = /* @__PURE__ */ C('<section class="panel"><h2 class="detail-title"> <span> </span></h2> <dl class="kv"><dt>Image</dt><dd> </dd> <dt>Kennung</dt><dd class="mono"> </dd> <dt>Erstellt</dt><dd> </dd> <dt>Neustart-Richtlinie</dt><dd> </dd> <dt>Netzwerkmodus</dt><dd> </dd> <dt>Privilegiert</dt><dd><!></dd></dl></section> <!> <section class="panel"><h3>Ports</h3> <!></section> <section class="panel"><h3>Netzwerke</h3> <!></section> <section class="panel"><h3>Einhängungen</h3> <!></section> <section class="panel"><h3>Grenzen</h3> <dl class="kv"><dt>Arbeitsspeicher</dt><dd> </dd> <dt>Prozessorkerne</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl></section> <section class="panel"><h3>Umgebungsvariablen</h3> <!></section>', 1), Ho = /* @__PURE__ */ C('<p class="muted small">Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>'), Uo = /* @__PURE__ */ C('<p class="muted">Das Protokoll ist leer.</p>'), Go = /* @__PURE__ */ C('<pre class="log" tabindex="0" aria-label="Protokoll des Containers"> </pre>'), qo = /* @__PURE__ */ C("<!> <!>", 1), Ko = /* @__PURE__ */ C('<div class="bar start"><button class="btn" type="button">← Zurück zur Liste</button> <button class="btn" type="button">Aktualisieren</button></div> <!> <!> <section class="panel"><div class="row"><h3>Protokoll</h3> <label class="tail">Letzte Zeilen <select><option>100</option><option>200</option><option>500</option><option>1000</option></select></label></div> <!></section>', 1);
function Ns(e, t) {
  Fn(t, !0);
  let r = wr(t, "apiBase"), n = wr(t, "id"), i = wr(t, "onback"), s = /* @__PURE__ */ K(null), a = /* @__PURE__ */ K("loading"), l = /* @__PURE__ */ K(""), f = /* @__PURE__ */ K(0), o = /* @__PURE__ */ K(null), u = /* @__PURE__ */ K(""), c = /* @__PURE__ */ K(200), p = /* @__PURE__ */ K(null), E = /* @__PURE__ */ K("loading"), x = /* @__PURE__ */ K(""), $ = /* @__PURE__ */ K(0);
  const _ = (b, y) => b instanceof tr ? b.message : y;
  mr(() => {
    const b = r(), y = n();
    d(f);
    const N = new AbortController();
    return I(a, "loading"), I(l, ""), st(b, `/containers/${encodeURIComponent(y)}`, N.signal).then((k) => {
      I(s, k, !0), I(a, "ready");
    }).catch((k) => {
      N.signal.aborted || (I(l, _(k, "Der Container konnte nicht geladen werden."), !0), I(a, "error"));
    }), () => N.abort();
  }), mr(() => {
    const b = r(), y = n();
    if (!(d(s)?.state === "running")) {
      I(o, null), I(u, "");
      return;
    }
    const k = new AbortController(), P = async () => {
      try {
        I(o, await st(b, `/containers/${encodeURIComponent(y)}/stats`, k.signal), !0), I(u, "");
      } catch (Ee) {
        k.signal.aborted || I(u, _(Ee, "Die Auslastung konnte nicht geladen werden."), !0);
      }
    };
    P();
    const ue = setInterval(P, 5e3);
    return () => {
      k.abort(), clearInterval(ue);
    };
  }), mr(() => {
    const b = r(), y = n(), N = d(c);
    d($);
    const k = new AbortController();
    return I(E, "loading"), I(x, ""), st(b, `/containers/${encodeURIComponent(y)}/logs?tail=${N}`, k.signal).then((P) => {
      I(p, P, !0), I(E, "ready");
    }).catch((P) => {
      k.signal.aborted || (I(x, _(P, "Das Protokoll konnte nicht geladen werden."), !0), I(E, "error"));
    }), () => k.abort();
  });
  const F = /* @__PURE__ */ gr(() => d(s) ? xs(d(s).state) : null), R = /* @__PURE__ */ gr(() => (d(s)?.env ?? []).map(xo)), D = (b, y) => !b || b <= 0 ? "unbegrenzt" : y(b);
  var S = {
    get apiBase() {
      return r();
    },
    set apiBase(b) {
      r(b), er();
    },
    get id() {
      return n();
    },
    set id(b) {
      n(b), er();
    },
    get onback() {
      return i();
    },
    set onback(b) {
      i(b), er();
    }
  }, U = Ko(), re = Ge(U), H = m(re), V = v(H, 2);
  h(re);
  var he = v(re, 2);
  {
    var se = (b) => {
      var y = on();
      g(b, y);
    }, ae = (b) => {
      var y = Ti(), N = m(y), k = T(N, !0), P = v(N, 2);
      h(y), ee(() => w(k, d(l))), _t("click", P, () => Lt(f)), g(b, y);
    };
    Q(he, (b) => {
      d(a) === "loading" && !d(s) ? b(se) : d(a) === "error" && b(ae, 1);
    });
  }
  var Ye = v(he, 2);
  {
    var ce = (b) => {
      var y = zo(), N = Ge(y), k = m(N), P = m(k), ue = v(P), Ee = T(ue, !0);
      h(k);
      var ge = v(k, 2), J = v(m(ge)), ve = T(J, !0), me = v(J, 3), He = T(me, !0), _e = v(me, 3), fe = T(_e, !0), we = v(_e, 3), Se = T(we, !0), ut = v(we, 3), Rt = T(ut, !0), X = v(ut, 3), de = m(X);
      {
        var Ct = (A) => {
          var z = yo();
          g(A, z);
        }, Ur = (A) => {
          var z = wn("Nein");
          g(A, z);
        };
        Q(de, (A) => {
          d(s).privileged ? A(Ct) : A(Ur, -1);
        });
      }
      h(X), h(ge), h(N);
      var dr = v(N, 2);
      {
        var cr = (A) => {
          var z = Ao(), ke = v(m(z), 2);
          {
            var ye = (oe) => {
              var De = No(), Ae = Ge(De), Pe = m(Ae), nt = m(Pe), $t = v(m(nt)), xt = T($t, !0);
              h(nt);
              var yt = v(nt, 2), jr = m(yt);
              let Kn;
              h(yt), h(Pe);
              var jn = v(Pe, 2), Wr = m(jn), Us = v(m(Wr)), Gs = T(Us);
              h(Wr);
              var Zr = v(Wr, 2), qs = m(Zr);
              let Wn;
              h(Zr), h(jn), h(Ae);
              var Zn = v(Ae, 2), Jn = v(m(Zn)), Ks = T(Jn, !0), Xn = v(Jn, 3), js = T(Xn, !0), Ws = v(Xn, 3), Zs = T(Ws, !0);
              h(Zn), ft(2), ee(
                (Js, Xs, Qs, ea, ta, ra, na, ia, sa) => {
                  w(xt, Js), Cn(yt, "aria-label", Xs), Kn = mi(jr, "", Kn, { width: Qs }), w(Gs, `${ea ?? ""}${ta ?? ""}`), Cn(Zr, "aria-label", ra), Wn = mi(qs, "", Wn, { width: na }), w(Ks, ia), w(js, sa), w(Zs, d(o).pids);
                },
                [
                  () => ln(d(o).cpuPercent),
                  () => "Prozessor " + ln(d(o).cpuPercent),
                  () => bi(d(o).cpuPercent) + "%",
                  () => Dt(d(o).memoryBytes),
                  () => d(o).memoryLimitBytes > 0 ? " von " + Dt(d(o).memoryLimitBytes) : "",
                  () => "Arbeitsspeicher " + ln(d(o).memoryPercent),
                  () => bi(d(o).memoryPercent) + "%",
                  () => Dt(d(o).networkRxBytes),
                  () => Dt(d(o).networkTxBytes)
                ]
              ), g(oe, De);
            }, Ne = (oe) => {
              var De = Do(), Ae = T(De, !0);
              ee(() => w(Ae, d(u))), g(oe, De);
            }, Te = (oe) => {
              var De = on();
              g(oe, De);
            };
            Q(ke, (oe) => {
              d(o) ? oe(ye) : d(u) ? oe(Ne, 1) : oe(Te, -1);
            });
          }
          h(z), g(A, z);
        };
        Q(dr, (A) => {
          d(s).state === "running" && A(cr);
        });
      }
      var Ut = v(dr, 2), Ds = v(m(Ut), 2);
      {
        var As = (A) => {
          var z = Fo();
          g(A, z);
        }, Fs = (A) => {
          var z = Ri();
          Oe(z, 21, () => d(s).ports ?? [], ht, (ke, ye) => {
            var Ne = So(), Te = T(Ne, !0);
            ee((oe) => w(Te, oe), [() => ys(d(ye))]), g(ke, Ne);
          }), h(z), g(A, z);
        };
        Q(Ds, (A) => {
          (d(s).ports ?? []).length === 0 ? A(As) : A(Fs, -1);
        });
      }
      h(Ut);
      var Gr = v(Ut, 2), Ss = v(m(Gr), 2);
      {
        var ks = (A) => {
          var z = ko();
          g(A, z);
        }, Os = (A) => {
          var z = Ri();
          Oe(z, 21, () => d(s).networks ?? [], ht, (ke, ye) => {
            var Ne = $o(), Te = m(Ne, !0), oe = v(Te);
            {
              var De = (Ae) => {
                var Pe = Oo(), nt = T(Pe);
                ee(() => w(nt, `(${d(ye).ip ?? ""})`)), g(Ae, Pe);
              };
              Q(oe, (Ae) => {
                d(ye).ip && Ae(De);
              });
            }
            h(Ne), ee(() => w(Te, d(ye).name)), g(ke, Ne);
          }), h(z), g(A, z);
        };
        Q(Ss, (A) => {
          (d(s).networks ?? []).length === 0 ? A(ks) : A(Os, -1);
        });
      }
      h(Gr);
      var qr = v(Gr, 2), $s = v(m(qr), 2);
      {
        var Is = (A) => {
          var z = Io();
          g(A, z);
        }, Ls = (A) => {
          var z = Yo(), ke = m(z), ye = v(m(ke));
          Oe(ye, 21, () => d(s).mounts ?? [], ht, (Ne, Te) => {
            var oe = Lo(), De = m(oe), Ae = T(De, !0), Pe = v(De), nt = T(Pe, !0), $t = v(Pe), xt = T($t, !0), yt = v($t), jr = T(yt, !0);
            h(oe), ee(() => {
              w(Ae, d(Te).type), w(nt, d(Te).name || d(Te).source), w(xt, d(Te).destination), w(jr, d(Te).rw ? "Lesen und Schreiben" : "Nur lesen");
            }), g(Ne, oe);
          }), h(ye), h(ke), h(z), g(A, z);
        };
        Q($s, (A) => {
          (d(s).mounts ?? []).length === 0 ? A(Is) : A(Ls, -1);
        });
      }
      h(qr);
      var Kr = v(qr, 2), Hn = v(m(Kr), 2), Un = v(m(Hn)), Ys = T(Un, !0), Gn = v(Un, 3), Bs = T(Gn, !0), Ps = v(Gn, 3), Ms = T(Ps, !0);
      h(Hn), h(Kr);
      var qn = v(Kr, 2), Vs = v(m(qn), 2);
      {
        var zs = (A) => {
          var z = Bo();
          g(A, z);
        }, Hs = (A) => {
          var z = Vo(), ke = Ge(z);
          Oe(ke, 21, () => d(R), ht, (ye, Ne) => {
            var Te = Mo(), oe = Ge(Te), De = T(oe, !0), Ae = v(oe, 2), Pe = m(Ae, !0), nt = v(Pe);
            {
              var $t = (xt) => {
                var yt = Po();
                g(xt, yt);
              };
              Q(nt, (xt) => {
                d(Ne).secret && xt($t);
              });
            }
            h(Ae), ee(() => {
              w(De, d(Ne).name), w(Pe, d(Ne).value);
            }), g(ye, Te);
          }), h(ke), ft(2), g(A, z);
        };
        Q(Vs, (A) => {
          d(R).length === 0 ? A(zs) : A(Hs, -1);
        });
      }
      h(qn), ee(
        (A, z, ke, ye) => {
          w(P, `${d(s).name ?? ""} `), Rn(ue, 1, `badge ${d(F).tone ?? ""}`), w(Ee, d(F).label), w(ve, d(s).image), w(He, d(s).id), w(fe, A), w(Se, d(s).restartPolicy || "keine"), w(Rt, d(s).networkMode || "–"), w(Ys, z), w(Bs, ke), w(Ms, ye);
        },
        [
          () => xn(d(s).created),
          () => D(d(s).limits?.memoryBytes, Dt),
          () => D(d(s).limits?.cpus, (A) => String(A).replace(".", ",")),
          () => D(d(s).limits?.pidsLimit, String)
        ]
      ), g(b, y);
    };
    Q(Ye, (b) => {
      d(s) && d(F) && b(ce);
    });
  }
  var Be = v(Ye, 2), pe = m(Be), rt = v(m(pe), 2), je = v(m(rt)), B = m(je);
  B.value = B.__value = 100;
  var O = v(B);
  O.value = O.__value = 200;
  var W = v(O);
  W.value = W.__value = 500;
  var le = v(W);
  le.value = le.__value = 1e3, h(je), oo(je), h(rt), h(pe);
  var be = v(pe, 2);
  {
    var q = (b) => {
      var y = on();
      g(b, y);
    }, Z = (b) => {
      var y = Ti(), N = m(y), k = T(N, !0), P = v(N, 2);
      h(y), ee(() => w(k, d(x))), _t("click", P, () => Lt($)), g(b, y);
    }, xe = (b) => {
      var y = qo(), N = Ge(y);
      {
        var k = (J) => {
          var ve = Ho();
          g(J, ve);
        };
        Q(N, (J) => {
          d(p).truncated && J(k);
        });
      }
      var P = v(N, 2);
      {
        var ue = (J) => {
          var ve = Uo();
          g(J, ve);
        }, Ee = /* @__PURE__ */ gr(() => d(p).text.trim() === ""), ge = (J) => {
          var ve = Go(), me = T(ve, !0);
          ee(() => w(me, d(p).text)), g(J, ve);
        };
        Q(P, (J) => {
          d(Ee) ? J(ue) : J(ge, -1);
        });
      }
      g(b, y);
    };
    Q(be, (b) => {
      d(E) === "loading" && !d(p) ? b(q) : d(E) === "error" ? b(Z, 1) : d(p) && b(xe, 2);
    });
  }
  return h(Be), _t("click", H, function(...b) {
    i()?.apply(this, b);
  }), _t("click", V, () => {
    Lt(f), Lt($);
  }), uo(je, () => d(c), (b) => I(c, b)), g(e, U), Sn(S);
}
Es(["click"]);
Rs(Ns, { apiBase: {}, id: {}, onback: {} }, [], [], { mode: "open" });
var jo = /* @__PURE__ */ C('<p class="muted">Keine Container vorhanden.</p>'), un = /* @__PURE__ */ C("<div> </div>"), Wo = /* @__PURE__ */ C('<tr><td><button class="link" type="button"> </button></td><td class="mono"> </td><td><span> </span></td><td> </td><td class="mono"></td></tr>'), Zo = /* @__PURE__ */ C('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Image</th><th>Zustand</th><th>Status</th><th>Ports</th></tr></thead><tbody></tbody></table></div>'), Jo = /* @__PURE__ */ C('<button type="button"> </button>'), Xo = /* @__PURE__ */ C('<p class="muted" role="status">Lädt …</p>'), Qo = /* @__PURE__ */ C('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), eu = /* @__PURE__ */ C('<section class="cards" aria-label="Zusammenfassung"><div class="card"><span class="num"> </span><span>laufen</span></div> <div class="card"><span class="num"> </span><span>pausiert</span></div> <div class="card"><span class="num"> </span><span>beendet</span></div> <div class="card"><span class="num"> </span><span>Images</span></div></section> <section class="panel"><h3>Docker auf diesem Server</h3> <dl class="kv"><dt>Name</dt><dd> </dd> <dt>Version</dt><dd> </dd> <dt>Speichertreiber</dt><dd> </dd> <dt>Datenverzeichnis</dt><dd class="mono"> </dd> <dt>Container gesamt</dt><dd> </dd></dl></section> <section class="panel"><h3>Container</h3> <!></section>', 1), pr = /* @__PURE__ */ C('<section class="panel"><!></section>'), tu = /* @__PURE__ */ C('<p class="muted">Keine Images vorhanden.</p>'), ru = /* @__PURE__ */ C('<span class="muted">ohne Bezeichnung</span>'), nu = /* @__PURE__ */ C('<span class="badge ok">In Benutzung</span>'), iu = /* @__PURE__ */ C('<span class="badge muted">Ungenutzt</span>'), su = /* @__PURE__ */ C('<tr><td><!><div class="mono muted"> </div></td><td> </td><td> </td><td><!></td></tr>'), au = /* @__PURE__ */ C('<div class="table-wrap"><table><thead><tr><th>Bezeichnung</th><th>Größe</th><th>Erstellt</th><th>Verwendung</th></tr></thead><tbody></tbody></table></div>'), lu = /* @__PURE__ */ C('<p class="muted">Keine Netzwerke vorhanden.</p>'), ou = /* @__PURE__ */ C('<span class="muted"> </span>'), uu = /* @__PURE__ */ C("<div> <!></div>"), fu = /* @__PURE__ */ C('<span class="muted">keine</span>'), du = /* @__PURE__ */ C('<tr><td> <div class="mono muted"> </div></td><td> </td><td class="mono"></td><td></td></tr>'), cu = /* @__PURE__ */ C('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Adressbereich</th><th>Container</th></tr></thead><tbody></tbody></table></div>'), vu = /* @__PURE__ */ C('<p class="muted">Keine Volumes vorhanden.</p>'), _u = /* @__PURE__ */ C('<tr><td class="mono"> </td><td> </td><td class="mono"> </td><td> </td><td> </td></tr>'), hu = /* @__PURE__ */ C('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Pfad auf dem Server</th><th>Größe</th><th>Erstellt</th></tr></thead><tbody></tbody></table></div>'), pu = /* @__PURE__ */ C('<div class="bar"><div class="tabs" role="group" aria-label="Bereiche von Docker"></div> <button class="btn" type="button">Aktualisieren</button></div> <!>', 1);
function Eu(e, t) {
  Fn(t, !0);
  const r = (U) => {
    var re = sn(), H = Ge(re);
    {
      var V = (se) => {
        var ae = jo();
        g(se, ae);
      }, he = (se) => {
        var ae = Zo(), Ye = m(ae), ce = v(m(Ye));
        Oe(ce, 21, () => d(c), (Be) => Be.idFull || Be.id, (Be, pe) => {
          const rt = /* @__PURE__ */ gr(() => xs(d(pe).state));
          var je = Wo(), B = m(je), O = m(B), W = T(O, !0);
          h(B);
          var le = v(B), be = T(le, !0), q = v(le), Z = m(q), xe = T(Z, !0);
          h(q);
          var b = v(q), y = T(b, !0), N = v(b);
          Oe(
            N,
            21,
            () => d(pe).ports ?? [],
            ht,
            (k, P) => {
              var ue = un(), Ee = T(ue, !0);
              ee((ge) => w(Ee, ge), [() => ys(d(P))]), g(k, ue);
            },
            (k) => {
              ft();
              var P = wn("–");
              g(k, P);
            }
          ), h(N), h(je), ee(() => {
            w(W, d(pe).name), w(be, d(pe).image), Rn(Z, 1, `badge ${d(rt).tone ?? ""}`), w(xe, d(rt).label), w(y, d(pe).status);
          }), _t("click", O, () => $(d(pe))), g(Be, je);
        }), h(ce), h(Ye), h(ae), g(se, ae);
      };
      Q(H, (se) => {
        d(c).length === 0 ? se(V) : se(he, -1);
      });
    }
    g(U, re);
  };
  let n = wr(t, "apiBase", 7, "/api/v1/plugins/docker");
  const i = [
    { id: "overview", label: "Übersicht" },
    { id: "containers", label: "Container" },
    { id: "images", label: "Images" },
    { id: "networks", label: "Netzwerke" },
    { id: "volumes", label: "Volumes" }
  ];
  let s = /* @__PURE__ */ K("overview"), a = /* @__PURE__ */ K(null), l = /* @__PURE__ */ K("loading"), f = /* @__PURE__ */ K(""), o = /* @__PURE__ */ K(0), u = /* @__PURE__ */ K(null), c = /* @__PURE__ */ K(We([])), p = /* @__PURE__ */ K(We([])), E = /* @__PURE__ */ K(We([])), x = /* @__PURE__ */ K(We([]));
  mr(() => {
    const U = d(s), re = n();
    d(o);
    const H = new AbortController();
    return I(l, "loading"), I(f, ""), (async () => {
      try {
        if (U === "overview") {
          const [V, he] = await Promise.all([
            st(re, "/info", H.signal),
            st(re, "/containers", H.signal)
          ]);
          I(u, V, !0), I(c, he ?? [], !0);
        } else U === "containers" ? I(c, await st(re, "/containers", H.signal) ?? [], !0) : U === "images" ? I(p, await st(re, "/images", H.signal) ?? [], !0) : U === "networks" ? I(E, await st(re, "/networks", H.signal) ?? [], !0) : I(x, await st(re, "/volumes", H.signal) ?? [], !0);
        I(l, "ready");
      } catch (V) {
        if (H.signal.aborted) return;
        I(f, V instanceof tr ? V.message : "Die Daten konnten nicht geladen werden.", !0), I(l, "error");
      }
    })(), () => H.abort();
  });
  function $(U) {
    I(a, U.idFull || U.id, !0);
  }
  var _ = {
    get apiBase() {
      return n();
    },
    set apiBase(U = "/api/v1/plugins/docker") {
      n(U), er();
    }
  }, F = sn(), R = Ge(F);
  {
    var D = (U) => {
      Ns(U, {
        get apiBase() {
          return n();
        },
        get id() {
          return d(a);
        },
        onback: () => I(a, null)
      });
    }, S = (U) => {
      var re = pu(), H = Ge(re), V = m(H);
      Oe(V, 21, () => i, (B) => B.id, (B, O) => {
        var W = Jo();
        let le;
        var be = T(W, !0);
        ee(() => {
          le = Rn(W, 1, "tab", null, le, { active: d(s) === d(O).id }), Cn(W, "aria-pressed", d(s) === d(O).id), w(be, d(O).label);
        }), _t("click", W, () => I(s, d(O).id, !0)), g(B, W);
      }), h(V);
      var he = v(V, 2);
      h(H);
      var se = v(H, 2);
      {
        var ae = (B) => {
          var O = Xo();
          g(B, O);
        }, Ye = (B) => {
          var O = Qo(), W = m(O), le = T(W, !0), be = v(W, 2);
          h(O), ee(() => w(le, d(f))), _t("click", be, () => Lt(o)), g(B, O);
        }, ce = (B) => {
          var O = eu(), W = Ge(O), le = m(W), be = m(le), q = T(be, !0);
          ft(), h(le);
          var Z = v(le, 2), xe = m(Z), b = T(xe, !0);
          ft(), h(Z);
          var y = v(Z, 2), N = m(y), k = T(N, !0);
          ft(), h(y);
          var P = v(y, 2), ue = m(P), Ee = T(ue, !0);
          ft(), h(P), h(W);
          var ge = v(W, 2), J = v(m(ge), 2), ve = v(m(J)), me = T(ve, !0), He = v(ve, 3), _e = T(He, !0), fe = v(He, 3), we = T(fe, !0), Se = v(fe, 3), ut = T(Se, !0), Rt = v(Se, 3), X = T(Rt, !0);
          h(J), h(ge);
          var de = v(ge, 2), Ct = v(m(de), 2);
          r(Ct), h(de), ee(() => {
            w(q, d(u).containers.running), w(b, d(u).containers.paused), w(k, d(u).containers.stopped), w(Ee, d(u).images), w(me, d(u).name), w(_e, d(u).version), w(we, d(u).storageDriver), w(ut, d(u).rootDir), w(X, d(u).containers.total);
          }), g(B, O);
        }, Be = (B) => {
          var O = pr(), W = m(O);
          r(W), h(O), g(B, O);
        }, pe = (B) => {
          var O = pr(), W = m(O);
          {
            var le = (q) => {
              var Z = tu();
              g(q, Z);
            }, be = (q) => {
              var Z = au(), xe = m(Z), b = v(m(xe));
              Oe(b, 21, () => d(p), (y) => y.idFull || y.id, (y, N) => {
                var k = su(), P = m(k), ue = m(P);
                {
                  var Ee = (X) => {
                    var de = sn(), Ct = Ge(de);
                    Oe(Ct, 17, () => d(N).tags ?? [], ht, (Ur, dr) => {
                      var cr = un(), Ut = T(cr, !0);
                      ee(() => w(Ut, d(dr))), g(Ur, cr);
                    }), g(X, de);
                  }, ge = (X) => {
                    var de = ru();
                    g(X, de);
                  };
                  Q(ue, (X) => {
                    (d(N).tags ?? []).length > 0 ? X(Ee) : X(ge, -1);
                  });
                }
                var J = v(ue), ve = T(J, !0);
                h(P);
                var me = v(P), He = T(me, !0), _e = v(me), fe = T(_e, !0), we = v(_e), Se = m(we);
                {
                  var ut = (X) => {
                    var de = nu();
                    g(X, de);
                  }, Rt = (X) => {
                    var de = iu();
                    g(X, de);
                  };
                  Q(Se, (X) => {
                    d(N).inUse ? X(ut) : X(Rt, -1);
                  });
                }
                h(we), h(k), ee(
                  (X, de) => {
                    w(ve, d(N).id), w(He, X), w(fe, de);
                  },
                  [
                    () => Dt(d(N).sizeBytes),
                    () => xn(d(N).created)
                  ]
                ), g(y, k);
              }), h(b), h(xe), h(Z), g(q, Z);
            };
            Q(W, (q) => {
              d(p).length === 0 ? q(le) : q(be, -1);
            });
          }
          h(O), g(B, O);
        }, rt = (B) => {
          var O = pr(), W = m(O);
          {
            var le = (q) => {
              var Z = lu();
              g(q, Z);
            }, be = (q) => {
              var Z = cu(), xe = m(Z), b = v(m(xe));
              Oe(b, 21, () => d(E), (y) => y.idFull || y.id, (y, N) => {
                var k = du(), P = m(k), ue = m(P, !0), Ee = v(ue), ge = T(Ee, !0);
                h(P);
                var J = v(P), ve = T(J, !0), me = v(J);
                Oe(
                  me,
                  21,
                  () => d(N).subnets ?? [],
                  ht,
                  (_e, fe) => {
                    var we = uu(), Se = m(we, !0), ut = v(Se);
                    {
                      var Rt = (X) => {
                        var de = ou(), Ct = T(de);
                        ee(() => w(Ct, `(Gateway ${d(fe).gateway ?? ""})`)), g(X, de);
                      };
                      Q(ut, (X) => {
                        d(fe).gateway && X(Rt);
                      });
                    }
                    h(we), ee(() => w(Se, d(fe).subnet)), g(_e, we);
                  },
                  (_e) => {
                    ft();
                    var fe = wn("–");
                    g(_e, fe);
                  }
                ), h(me);
                var He = v(me);
                Oe(
                  He,
                  21,
                  () => d(N).containers ?? [],
                  ht,
                  (_e, fe) => {
                    var we = un(), Se = T(we, !0);
                    ee(() => w(Se, d(fe).name)), g(_e, we);
                  },
                  (_e) => {
                    var fe = fu();
                    g(_e, fe);
                  }
                ), h(He), h(k), ee(() => {
                  w(ue, d(N).name), w(ge, d(N).id), w(ve, d(N).driver);
                }), g(y, k);
              }), h(b), h(xe), h(Z), g(q, Z);
            };
            Q(W, (q) => {
              d(E).length === 0 ? q(le) : q(be, -1);
            });
          }
          h(O), g(B, O);
        }, je = (B) => {
          var O = pr(), W = m(O);
          {
            var le = (q) => {
              var Z = vu();
              g(q, Z);
            }, be = (q) => {
              var Z = hu(), xe = m(Z), b = v(m(xe));
              Oe(b, 21, () => d(x), (y) => y.name, (y, N) => {
                var k = _u(), P = m(k), ue = T(P, !0), Ee = v(P), ge = T(Ee, !0), J = v(Ee), ve = T(J, !0), me = v(J), He = T(me, !0), _e = v(me), fe = T(_e, !0);
                h(k), ee(
                  (we, Se) => {
                    w(ue, d(N).name), w(ge, d(N).driver), w(ve, d(N).mountpoint), w(He, we), w(fe, Se);
                  },
                  [
                    () => d(N).sizeBytes == null ? "nicht ermittelt" : Dt(d(N).sizeBytes),
                    () => xn(d(N).created)
                  ]
                ), g(y, k);
              }), h(b), h(xe), h(Z), g(q, Z);
            };
            Q(W, (q) => {
              d(x).length === 0 ? q(le) : q(be, -1);
            });
          }
          h(O), g(B, O);
        };
        Q(se, (B) => {
          d(l) === "loading" ? B(ae) : d(l) === "error" ? B(Ye, 1) : d(s) === "overview" && d(u) ? B(ce, 2) : d(s) === "containers" ? B(Be, 3) : d(s) === "images" ? B(pe, 4) : d(s) === "networks" ? B(rt, 5) : d(s) === "volumes" && B(je, 6);
        });
      }
      _t("click", he, () => Lt(o)), g(U, re);
    };
    Q(R, (U) => {
      d(a) ? U(D) : U(S, -1);
    });
  }
  return g(e, F), Sn(_);
}
Es(["click"]);
customElements.define("nexos-plugin-docker", Rs(Eu, { apiBase: {} }, [], [], { mode: "open" }, Vl));
