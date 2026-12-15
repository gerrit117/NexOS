const Wt = /* @__PURE__ */ Symbol("$state"), ki = /* @__PURE__ */ Symbol("component"), ca = /* @__PURE__ */ Symbol("legacy props"), Oi = /* @__PURE__ */ Symbol("attributes"), gn = /* @__PURE__ */ Symbol("class"), mn = /* @__PURE__ */ Symbol("style"), wn = /* @__PURE__ */ Symbol("text"), Nr = /* @__PURE__ */ Symbol("form reset");
const va = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), wr = 3, br = 8, _a = 1, ha = 2, $i = 4, pa = 8, Ea = 16, ga = 1, Ii = "[", Li = "[!", bn = "[?", On = "]", yt = {}, pe = /* @__PURE__ */ Symbol("uninitialized"), ma = "http://www.w3.org/1999/xhtml", Mi = !1;
function wa() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function Vr(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function ba() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Ta() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let M = !1;
function Xe(e) {
  M = e;
}
let Y;
function Ie(e) {
  if (e === null)
    throw Vr(), yt;
  return Y = e;
}
function zr() {
  return Ie(/* @__PURE__ */ rt(Y));
}
function p(e) {
  if (M) {
    if (/* @__PURE__ */ rt(Y) !== null)
      throw Vr(), yt;
    Y = e;
  }
}
function Et(e = 1) {
  if (M) {
    for (var t = e, r = Y; t--; )
      r = /** @type {TemplateNode} */
      /* @__PURE__ */ rt(r);
    Y = r;
  }
}
function Tn(e = !0) {
  for (var t = 0, r = Y; ; ) {
    if (nt(r) === br) {
      var n = Vt(r) ?? "";
      if (n === On) {
        if (t === 0) return r;
        t -= 1;
      } else (n === Ii || n === Li || // "[?" followed by the serialized error, for failed boundaries
      n.startsWith(bn) || // "[1", "[2", etc. for if blocks
      n[0] === "[" && !isNaN(Number(n.slice(1)))) && (t += 1);
    }
    var i = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ rt(r)
    );
    e && Zn(r), r = i;
  }
}
function $n(e) {
  if (!e || nt(e) !== br)
    throw Vr(), yt;
  return Vt(e) ?? "";
}
var Hr = Array.isArray, Ra = Array.prototype.indexOf, tr = Array.prototype.includes, Ur = Array.from, Fr = Object.keys, _r = Object.defineProperty, mt = Object.getOwnPropertyDescriptor, xa = Object.getOwnPropertyDescriptors, ya = Object.prototype, Ca = Array.prototype, Yi = Object.getPrototypeOf, li = Object.isExtensible;
const Na = () => {
};
function Da(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Aa() {
  var e, t, r = new Promise((n, i) => {
    e = n, t = i;
  });
  return { promise: r, resolve: e, reject: t };
}
function Fa(e) {
  var t = U;
  if (t === null)
    return e;
  if ((t.f & 32768) === 0 && (t.f & 4) === 0)
    throw e;
  Gr(e, t);
}
function Gr(e, t) {
  if (e === yt)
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
function Sa(e, t, r) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function ka(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Oa() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function $a(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Ia() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function La() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function Bi() {
  throw new Error("https://svelte.dev/e/invalid_bundler_config");
}
function Ma() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Ya() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Ba() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Pa() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let In = !1, Va = !1, Ln = !1, Ne = null;
function Sr(e) {
  Ne = e;
}
function Mn(e, t = !1, r) {
  Ne = {
    p: Ne,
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
function Yn(e) {
  var t = (
    /** @type {ComponentContext} */
    Ne
  ), r = t.e;
  if (r !== null) {
    t.e = null;
    for (var n of r)
      ji(n);
  }
  return e !== void 0 && (t.x = e), t.i = !0, Ne = t.p, Bn(e);
}
function Bn(e = {}) {
  return _r(e, ki, { value: !0 }), e;
}
function Pi() {
  return !0;
}
let Lt = [];
function Vi() {
  var e = Lt;
  Lt = [], Da(e);
}
function Pn(e) {
  if (Lt.length === 0 && !fr) {
    var t = Lt;
    queueMicrotask(() => {
      t === Lt && Vi();
    });
  }
  Lt.push(e);
}
function za() {
  for (; Lt.length > 0; )
    Vi();
}
function zi(e) {
  return e === this.v;
}
function Ha(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Hi(e) {
  return !Ha(e, this.v);
}
let Ui = null;
function Ua(e, t, r, n) {
  var i = t.map(qr);
  {
    n(i);
    return;
  }
}
function Ga(e) {
  for (; e.merged !== null; ) e = e.merged;
  return e;
}
const qa = -7169;
function Ce(e, t) {
  e.f = e.f & qa | t;
}
function Tr(e) {
  (e.f & 512) !== 0 || e.edges === null ? Ce(e, 1024) : Ce(e, 4096);
}
// @__NO_SIDE_EFFECTS__
function qr(e) {
  var t = 2050;
  return U !== null && (U.f |= 524288), {
    ctx: Ne,
    deps: null,
    dv: null,
    edges: null,
    effects: null,
    equals: zi,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      pe
    ),
    wv: 0,
    parent: U,
    ac: null
  };
}
const oi = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function Dr(e) {
  const t = /* @__PURE__ */ qr(e);
  return ns(t), t;
}
// @__NO_SIDE_EFFECTS__
function Ka(e) {
  const t = /* @__PURE__ */ qr(e);
  return t.equals = Hi, t;
}
function ja(e) {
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
function Kr(e) {
  var t = U, r = e.parent;
  if (!dt && r !== null && e.v !== pe && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & 24576) !== 0)
    return wa(), Tr(e), e.v;
  Ct(r);
  try {
    return ja(e), ls(e);
  } finally {
    Ct(t);
  }
}
function hr(e) {
  var t = (
    /** @type {Derived} */
    e
  );
  if (Kn(t)) {
    var r = Ee?.records, n = r?.get(t);
    n !== void 0 && Yr(n.deps, n.dv) ? (r.delete(t), fs(t, n)) : Kr(t);
  }
}
function kr(e) {
  var t = (
    /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
    Mt
  ), r = t.get(e);
  if (r !== void 0 || Ve !== null && (e.f & 512) === 0 && (r = gl(e), r !== void 0))
    return r;
  var n = Er, i = (
    /** @type {Batch} */
    Ee
  ), s = (
    /** @type {Map<Value, BatchValue>} */
    j.get(e)
  ), a = s ?? e, l = s === void 0 ? (e.f & 67108864) !== 0 : s.assigned, u = (
    /** @type {DerivedRecord | undefined} */
    i.get_record(e)
  );
  return l && !qn((u ?? e).deps, a.wv) ? r = a : u !== void 0 && Yr(u.deps, u.dv) ? r = u : s === void 0 && !l && e.dv !== null && Yr(e.deps, e.dv) ? r = e : (Kr(e), r = /** @type {DerivedRecord | undefined} */
  i.records?.get(e) ?? e), (e.f & 512) !== 0 ? t.set(e, r) : Ve !== null && ml(e, r, n), r;
}
function Wa(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & 134217728) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = Na), jn(t), zn(t));
}
function Gi(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && gr(t);
}
function Or(e, t) {
  var r = {
    f: 0,
    v: e,
    reactions: null,
    equals: zi,
    rv: 0,
    wv: 0
  };
  return r;
}
// @__NO_SIDE_EFFECTS__
function H(e, t) {
  const r = Or(e);
  return ns(r), r;
}
// @__NO_SIDE_EFFECTS__
function qi(e, t = !1, r = !0) {
  const n = Or(e);
  return t || (n.equals = Hi), n;
}
function ur(e) {
  B !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!Ke || (B.f & 131072) !== 0) && Pi() && (B.f & 4325394) !== 0 && (Qe === null || !Qe.has(e)) && Ba();
}
function $(e, t, r = !1) {
  return ur(e), gt(e, t, r);
}
function gt(e, t, r = !1) {
  let n = r ? Je(t) : t;
  return $r(e, n, cr);
}
function Za(e, t) {
  return ur(e), $r(e, t, cr);
}
function $r(e, t, r = null) {
  var n = e.equals(t) && (e.f & 8388608) === 0, i = j?.get(e);
  if (!n || i !== void 0 && (i.e || !e.equals.call(i, t))) {
    var s = je.ensure();
    (e.f & 67110914) === 2050 && Kr(
      /** @type {Derived} */
      e
    ), s.capture(e, t, n, !1, r), U !== null && (U.f & 1024) !== 0 && (U.f & 96) === 0 && (Pe === null ? pl([e]) : Pe.push(e));
  } else dt && Ki(e);
  return t;
}
function Gt(e, t = 1) {
  var r = f(e), n = t === 1 ? r++ : r--;
  return Za(e, r), n;
}
function ui(e) {
  gt(e, e.v + 1);
}
let Tt = null, Ut = null, ie = null, Rr = null, se = null;
function Rn(e) {
  se = e;
}
function Ir(e) {
  var t = se = {
    reverted_values: new Map(se?.reverted_values),
    derived_cache: /* @__PURE__ */ new Map(),
    parent: se
  };
  for (const [r, n] of e ?? []) t.reverted_values.set(r, n);
  return t;
}
function Ki(e) {
  for (var t = se; t !== null; t = t.parent)
    t.reverted_values.delete(e), t.derived_cache.clear();
}
let j = null, Mt = null, Ee = null, xn = null;
var sn = /* @__PURE__ */ new Set();
let fr = !1, dr = null, cr = null;
var fi = 0, $t = null, an = 0;
let Ja = 1, ln = null, di = 0;
const yn = [], Lr = [];
function Xa(e) {
  for (let t = Lr.length - 1; t >= 0; t--)
    e.wv >= Lr[t] && yn[t].push(e);
}
class je {
  id = Ja++;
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
  #y = !1;
  #f = !1;
  constructor() {
    Ut === null ? Tt = Ut = this : (Ut.next = this, this.prev = Ut), Ut = this;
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
    if (ie = Rr = this, this.#i.length > 0) {
      for (const R of this.#i) {
        var t = this.#t.get(R) ?? 0;
        t <= 1 ? this.#t.delete(R) : this.#t.set(R, t - 1);
      }
      this.#i.length = 0;
    }
    if (se?.derived_cache.clear(), this.started = !0, ln = this.id, this.#a.size > 0) {
      for (const [R, A] of this.#a) this.#m(R, A);
      this.#a.clear();
    }
    this.activate();
    for (var r = dr = [], n = [], i = cr = [], s = di + 1; this.#n.length > 0; ) {
      fi++ > 1e3 && (this.#_(), tl());
      var a = ++di, l = this.#h(a);
      yn.push(l), Lr.push(a);
      try {
        for (let R = 0; R < l.length; R++) {
          var u = l[R];
          (u.f & 16384) === 0 && this.#E(u, r, n, a);
        }
      } catch (R) {
        const A = this.#v();
        if (A)
          this.#o(n), this.#o(r), this.#o(this.#n), this.#o(i);
        else {
          for (const F of this.#n)
            Ce(F, 1024);
          for (const F of i)
            Ce(F, 1024);
        }
        this.#n = [];
        for (const F of l)
          Cn(F, 0);
        throw A || this.discard(), R;
      } finally {
        yn.pop(), Lr.pop();
      }
      if (this.#n.length > 0) {
        for (const R of n) this.#n.push(R);
        for (const R of r) this.#n.push(R);
        n.length = 0, r.length = 0;
      }
    }
    if (ie = null, i.length > 0) {
      var d = je.ensure();
      for (const R of i)
        (R.f & 1024) === 0 && d.schedule(R, 4096);
    }
    if (dr = null, cr = null, this.merge_requests.size > 0) {
      const R = Array.from(this.merge_requests, Ga).filter((A) => A !== this && A.linked && !A.is_fork).sort((A, F) => A.id - F.id);
      if (this.merge_requests.clear(), R.length > 0) {
        this.#o(n), this.#o(r);
        for (var o = this, c = R.length; c--; ) {
          var h = R[c];
          h !== o && (h.#T(o), o = h);
        }
        return o;
      }
    }
    if (this.#v()) {
      this.#o(n), this.#o(r);
      for (const R of this.#l)
        Cn(R, s);
      return i.length > 0 ? (
        /** @type {Batch} */
        /** @type {unknown} */
        ie
      ) : null;
    }
    const E = this.#b();
    if (E)
      return this.#o(n), this.#o(r), E.#T(this), E;
    this.#x(!0), this.#R(this.#e);
    var x = xr, D = Zt;
    try {
      xr = !0;
      var v = ci(n);
      ci(r, v);
    } finally {
      xr = x, Zt = D;
    }
    this.#s?.resolve();
    var O = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      ie
    );
    if (this.#t.size === 0 && (this.#n.length === 0 || O !== null) && this.#_(), O !== null && se !== null)
      for (const [R, A] of se.reverted_values)
        O.previous.get(R)?.wv !== A.wv && se.reverted_values.delete(R);
    return O;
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
      var a = s.f, l = (a & 96) !== 0, u = l && s.wv < i, d = u || (a & 139264) !== 0 || this.#d(s);
      if (!d && s.fn !== null) {
        l ? (a & 64) !== 0 && (s.wv = i - 1) : (a & 4) !== 0 ? r.push(s) : Kn(s) && gr(s);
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
      i !== 0 && (this.#g(n, n.dv === null ? 4096 : i), Ce(n, 1024));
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
    var a = this.previous.get(t), l = nl(this, t);
    a === void 0 && (a = l?.previous.get(t), a === void 0 && (t.v !== pe || (t.f & 4194306) === 0) && (a = {
      v: t.v,
      wv: t.wv,
      e: (t.f & 8388608) !== 0,
      assigned: (t.f & 67108864) !== 0
    }), a !== void 0 && this.previous.set(t, a)), dt ? Ki(t) : a !== void 0 && (se?.reverted_values.set(t, a), se?.derived_cache.clear());
    var u = {
      v: r,
      wv: n ? t.wv : Gn(),
      e: i,
      // a write to a derived is an assignment
      assigned: (t.f & 2) !== 0,
      async: (t.f & 4194304) !== 0
    };
    this.current.set(t, u), xr && (Zt ??= /* @__PURE__ */ new Set()).add(t), j?.set(t, u), n && Un(), Mt?.delete(
      /** @type {Derived} */
      t
    ), !this.is_fork && l !== null && l.previous.set(t, u), !this.is_fork && !n && l === null && il(t, u), n || ($t = null, an = 0, this.mark(t, 2048, s), $t = null);
  }
  deactivate() {
    ie = Rr = j = Mt = Ee = null;
  }
  flush() {
    var t = Ir(this.previous);
    try {
      if (this.#c(), sn.size > 0)
        for (const r of sn)
          sn.delete(r), r.linked && !r.#f && r.#c();
    } finally {
      fi = 0, xn = null, dr = null, cr = null, se = t.parent, this.deactivate();
    }
  }
  discard() {
    this.#R(this.#r);
    for (const t of this.async_deriveds.values())
      t.reject(oi);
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
      wt?.size ? wt : null
    );
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    (this.#r ??= /* @__PURE__ */ new Map()).set(
      t,
      wt?.size ? wt : null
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
    t === null || t.size === 0 || (ps(() => {
      for (const [n, i] of t) {
        if (i === null) {
          n(this);
          continue;
        }
        var r = Ir();
        for (const [s, a] of i)
          r.reverted_values.has(s) && r.reverted_values.set(s, a);
        try {
          n(this);
        } finally {
          se = r.parent;
        }
      }
    }), t.clear());
  }
  settled() {
    return (this.#s ??= Aa()).promise;
  }
  static ensure() {
    if (ie === null) {
      const t = ie = new je();
      Rr === null && !fr && Pn(() => {
        t.started || t.flush();
      });
    }
    return ie;
  }
  /**
   * Make this the current batch, and its view of the world the active one
   */
  activate() {
    ie = this, Ee = this, ln !== this.id && (ln = null);
    {
      j = Mt = null;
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
      if (an += s, an > 1e5 && $t === null && ($t = /* @__PURE__ */ new Set()), $t !== null) {
        if ($t.has(t)) return;
        $t.add(t);
      }
      for (var a = 0; a < s; a++) {
        var l = i[a], u = l.f, d = (u & 2048) === 0;
        if ((u & 2) !== 0) {
          d && Ce(l, r);
          var o = (
            /** @type {Derived} */
            l
          );
          Mt?.delete(o), this.mark(o, 4096, n);
        } else if (d) {
          var c = (
            /** @type {Effect} */
            l
          );
          (u & 16) !== 0 && at !== null && (Ce(c, r), at.add(c)), n !== null ? (Ce(c, r), n.push(c)) : this.schedule(c, r);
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
    if (xn = t, Rr === this || !this.started && !this.is_fork && t === B) {
      this.#m(t, r);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && Ee === null) {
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
    (t.f & 2048) === 0 && Ce(t, r), this.#n.push(t);
  }
  /** @param {boolean} commit whether the effects' runs become global state */
  #x(t = !1) {
    var r = this.records;
    if (r !== null) {
      this.records = null;
      for (const [i, s] of r)
        if ((i.f & 16386) === 0) {
          var n = (i.f & 4194304) !== 0 && pi(s) && !pi(i);
          if (t && !n && (fs(i, s), (i.f & 4194304) !== 0))
            for (let a = Tt; a !== null; a = a.next)
              a !== this && !a.records?.has(i) && a.async_deriveds.get(
                /** @type {Effect} */
                i
              )?.reject(oi);
          xl(i);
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
      t === null ? Tt = r : t.next = r, r === null ? Ut = t : r.prev = t, this.linked = !1, this.#x();
    }
  }
}
let Qa = null;
function qt(e) {
  return el(e);
}
function el(e) {
  var t = fr, r = Ee !== ie ? Ee : null;
  fr = !0;
  try {
    for (var n; ; ) {
      if (za(), ie === null)
        return (
          /** @type {T} */
          n
        );
      ie.flush();
    }
  } finally {
    fr = t, Ee = r;
  }
}
function tl() {
  try {
    Ia();
  } catch (e) {
    Gr(e, xn);
  }
}
var xr = !1, Zt = null;
let at = null, wt = null;
function rl(e) {
  if ((e.f & 32772) !== 4) return !1;
  for (var t = e.b; t !== null; t = t.parent)
    if (t.is_pending)
      return t.defer_effect(e), !0;
  return !1;
}
function ci(e, t = null) {
  var r = e.length;
  if (r === 0) return t;
  for (var n = 0; n < r; ) {
    var i = e[n++];
    if ((i.f & 24576) === 0 && // don't run if already marked for destruction in the next batch
    // (this can happen if an effect writes a value which e.g. makes an if block falsy)
    !ie?.is_skipped(i) && !rl(i) && Kn(i)) {
      at = /* @__PURE__ */ new Set();
      var s = pr;
      if (gr(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && Hn(i), at?.size > 0) {
        var a = se;
        t !== null && Ir(t);
        var l = wt;
        wt = new Map(t);
        try {
          for (const d of at) {
            if ((d.f & 24576) !== 0 || ie?.is_skipped(d)) continue;
            const o = [d];
            let c = d.parent;
            for (; c !== null; )
              at.has(c) && (at.delete(c), o.push(c)), c = c.parent;
            for (let h = o.length - 1; h >= 0; h--) {
              const E = o[h];
              (E.f & 24576) !== 0 || ie?.is_skipped(E) || gr(E);
            }
          }
        } finally {
          wt = l, at?.clear(), se = a;
        }
      }
      if (pr !== s && ie !== null && Zt !== null)
        for (const d of Zt) {
          var u = ie.current.get(d);
          u !== void 0 && u.wv > s && (t ??= /* @__PURE__ */ new Map()).set(d, u);
        }
    }
    Zt?.clear();
  }
  return at = null, t;
}
function nl(e, t) {
  for (var r = e.next; r !== null && (r.is_fork || !r.current.has(t)); )
    r = r.next;
  return r;
}
function il(e, t) {
  Un(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | 8388608 : e.f & -8388609, (e.f & 2) !== 0 && (e.f |= 67108864, Tr(
    /** @type {Derived} */
    e
  ));
}
function Cn(e, t) {
  if (!(t !== 0 && (e.f & 32) !== 0 && e.wv < t)) {
    Ce(e, 1024);
    for (var r = e.first; r !== null; )
      Cn(r, t), r = r.next;
  }
}
function sl(e) {
  U === null && (B === null && $a(), Oa()), dt && ka();
}
function al(e, t) {
  var r = t.last;
  r === null ? t.last = t.first = e : (r.next = e, e.prev = r, t.last = e);
}
function ft(e, t) {
  var r = U;
  r !== null && (r.f & 8192) !== 0 && (e |= 8192);
  var n = {
    ctx: Ne,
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
    r: Ui
  }, i = n;
  if ((e & 4) !== 0)
    dr !== null ? dr.push(n) : je.ensure().schedule(n, 2048);
  else if (t !== null) {
    try {
      gr(n);
    } catch (a) {
      throw ze(n), a;
    }
    i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && // either `null`, or a singular child
    (i.f & 524288) === 0 && (i = i.first, (e & 16) !== 0 && (e & 65536) !== 0 && i !== null && (i.f |= 65536));
  }
  if (i !== null && (i.parent = r, r !== null && al(i, r), B !== null && (B.f & 2) !== 0 && (e & 64) === 0)) {
    var s = (
      /** @type {Derived} */
      B
    );
    (s.effects ??= []).push(i);
  }
  return n;
}
function ll() {
  return B !== null && !Ke;
}
function ol(e) {
  const t = ft(8, null);
  return Ce(t, 1024), t.teardown = e, t;
}
function Kt(e) {
  sl();
  var t = (
    /** @type {Effect} */
    U.f
  ), r = !B && (t & 32) !== 0 && Ne !== null && !Ne.i;
  if (r) {
    var n = (
      /** @type {ComponentContext} */
      Ne
    );
    (n.e ??= []).push(e);
  } else
    return ji(e);
}
function ji(e) {
  return ft(4, e);
}
function ul(e) {
  je.ensure();
  const t = ft(524352, e);
  return () => {
    ze(t);
  };
}
function fl(e) {
  je.ensure();
  const t = ft(524352, e);
  return (r = {}) => new Promise((n) => {
    r.outro ? Qt(t, () => {
      ze(t), n(void 0);
    }) : (ze(t), n(void 0));
  });
}
function Wi(e) {
  return ft(4, e);
}
function Zi(e, t = 0) {
  return ft(8 | t, e);
}
function te(e, t = [], r = [], n = []) {
  Ua(n, t, r, (i) => {
    ft(8, () => {
      e(...i.map(f));
    });
  });
}
function Vn(e, t = 0) {
  var r = ft(16 | t, e);
  return r;
}
function Rt(e) {
  return ft(524320, e);
}
function Ji(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const r = dt, n = jr, i = se, s = B;
    _i(!0), tt(null);
    try {
      t.call(null);
    } catch (a) {
      Gr(a, e.parent);
    } finally {
      _i(r, n), Rn(i), tt(s);
    }
  }
}
function zn(e, t = !1) {
  var r = e.first;
  for (e.first = e.last = null; r !== null; ) {
    var n = r.next;
    (r.f & 64) !== 0 ? Xi(r) : ze(r, t), r = n;
  }
}
function dl(e) {
  for (var t = e.first; t !== null; ) {
    var r = t.next;
    (t.f & 64) !== 0 ? (Hn(t), Xi(t)) : (t.f & 32) === 0 && ze(t), t = r;
  }
}
function Xi(e) {
  e.parent = e.prev = e.next = null, Xa(e);
}
function ze(e, t = !0) {
  var r = !1;
  (t || (e.f & 262144) !== 0) && e.nodes !== null && e.nodes.end !== null && (cl(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), r = !0), e.f |= 33554432, zn(e, t && !r), jn(e);
  var n = e.nodes && e.nodes.t;
  if (n !== null)
    for (const s of n)
      s.stop();
  Ji(e), e.f ^= 33554432, e.f |= 16384;
  var i = e.parent;
  i !== null && i.first !== null && Hn(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function cl(e, t) {
  for (; e !== null; ) {
    var r = e === t ? null : /* @__PURE__ */ rt(e);
    Zn(
      /** @type {ChildNode} */
      e
    ), e = r;
  }
}
function Hn(e) {
  var t = e.parent, r = e.prev, n = e.next;
  r !== null && (r.next = n), n !== null && (n.prev = r), t !== null && (t.first === e && (t.first = n), t.last === e && (t.last = r));
}
function Qt(e, t, r = !0) {
  var n = [];
  e.f |= 256, Qi(e, n, !0);
  var i = () => {
    r && ze(e), t && t();
  }, s = n.length;
  if (s > 0) {
    var a = se, l = () => {
      if (!--s) {
        var d = se;
        try {
          a && (a.derived_cache.clear(), Rn(a)), i();
        } finally {
          a && Rn(d);
        }
      }
    };
    for (var u of n)
      u.out(l);
  } else
    i();
}
function Qi(e, t, r) {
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
        Qi(i, t, a ? r : !1);
      }
      i = s;
    }
  }
}
function Mr(e) {
  e.f &= -257, es(e, !0);
}
function es(e, t) {
  if ((e.f & 256) === 0 && (e.f & 8192) !== 0) {
    e.f ^= 8192;
    var r = In;
    ((e.f & 1024) === 0 || r) && je.ensure().schedule(e, 4096);
    for (var n = e.first; n !== null; ) {
      var i = n.next, s = (n.f & 65536) !== 0 || (n.f & 32) !== 0;
      es(n, s ? t : !1), n = i;
    }
    var a = e.nodes && e.nodes.t;
    if (a !== null)
      for (const l of a)
        (l.is_global || t) && l.in();
  }
}
function ts(e, t) {
  if (e.nodes)
    for (var r = e.nodes.start, n = e.nodes.end; r !== null; ) {
      var i = r === n ? null : /* @__PURE__ */ rt(r);
      ut(t, r), r = i;
    }
}
let vi = !1;
function vl() {
  vi || (vi = !0, Ll(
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
            t[Nr]?.();
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function _l(e) {
  var t = B, r = U;
  tt(null), Ct(null);
  try {
    return e();
  } finally {
    tt(t), Ct(r);
  }
}
function hl(e, t, r, n = r) {
  e.addEventListener(t, () => _l(r));
  const i = (
    /** @type {any} */
    e[Nr]
  );
  i ? e[Nr] = () => {
    i(), n(!0);
  } : e[Nr] = () => n(!0), vl();
}
let dt = !1, jr = 0;
function _i(e, t = pr) {
  dt = e, jr = t;
}
let rs = { v: void 0, wv: 0, e: !1, assigned: !1 }, B = null, Ke = !1;
function tt(e) {
  B = e;
}
let U = null;
function Ct(e) {
  U = e;
}
let Qe = null;
function ns(e) {
  B !== null && ((B.f & 2097152) !== 0 || (B.f & 2) !== 0) && (Qe ??= /* @__PURE__ */ new Set()).add(e);
}
let ae = null, $e = 0, Jt = null, Pe = null;
function pl(e) {
  Pe = e;
}
let pr = 1, Yt = 0, Bt = Yt;
function hi(e) {
  Bt = e;
}
let et = 0, Ve = null, Er = 0;
function Un() {
  et !== 0 && (Ve?.clear(), Er++);
}
function El() {
  et = 0, Ve = null;
}
function gl(e) {
  if (Ve !== null) {
    var t = Ve.get(e);
    if (t && t.entry.wv === t.wv) return t.entry;
  }
}
function ml(e, t, r) {
  Ve !== null && r === Er && Ve.set(e, { entry: t, wv: t.wv });
}
function Gn(e = !1) {
  return e || Un(), ++pr;
}
function is(e) {
  return j === null ? (hr(e), e.wv) : (e.f & 2) !== 0 ? kr(
    /** @type {Derived} */
    e
  ).wv : (j.get(e) ?? e).wv;
}
function Yr(e, t) {
  if (e !== null) {
    et !== 0 && j !== null && (et += t.length, et > 1e5 && (Ve ??= /* @__PURE__ */ new Map()));
    for (var r = 0; r < t.length; r++)
      if (is(e[r]) !== t[r]) return !1;
  }
  return !0;
}
function qn(e, t, r = null) {
  if (e !== null)
    for (var n = 0; n < e.length; n++) {
      var i = e[n];
      if ((i.f & 2) === 0) {
        if (is(i) > t) return !0;
        continue;
      }
      var s = (
        /** @type {Derived} */
        i
      );
      if (j === null ? hr(
        /** @type {Derived} */
        i
      ) : s = kr(
        /** @type {Derived} */
        i
      ), s.wv > t) {
        var a = s === i ? (i.f & 67108864) !== 0 : !("dv" in s);
        if (a) return !0;
        if (r === null)
          r = /* @__PURE__ */ new Set();
        else if (r.has(s))
          continue;
        if (qn(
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
function ss(e) {
  return (e.f & 4194320) !== 0 && Ee?.get_record(e) || e;
}
function Kn(e) {
  var t = e.f;
  if ((t & 6144) === 0)
    return !1;
  if ((t & 67108864) !== 0) {
    if (qn(e.deps, e.wv)) return !0;
  } else {
    if ((t & 2048) !== 0)
      return !0;
    var r = ss(e), n = r.deps, i = r.dv;
    if (i === null) return !0;
    if (j === null) {
      var s = et !== 0, a = Er;
      if (s && (et += i.length, et > 1e5 && (Ve ??= /* @__PURE__ */ new Map(), (t & 512) === 0 && Ve.get(
        /** @type {Derived} */
        e
      ) === null)))
        return !1;
      for (var l = 0, u = i.length; l < u; l++) {
        var d = (
          /** @type {Value[]} */
          n[l]
        );
        if (hr(d), d.wv !== i[l]) return !0;
      }
      s && (t & 514) === 2 && a === Er && Ve?.set(
        /** @type {Derived} */
        e,
        null
      );
    } else if (!Yr(n, i))
      return !0;
  }
  return (t & 512) !== 0 && Ce(e, 1024), !1;
}
function as(e, t, r) {
  var n = e.reactions;
  if (n !== null && !(Qe !== null && Qe.has(e)))
    for (var i = r === void 0 ? 2048 : 4096, s = 0; s < n.length; s++) {
      var a = n[s];
      if ((a.f & 2) !== 0) {
        var l = (
          /** @type {Derived} */
          a
        );
        if (r ??= /* @__PURE__ */ new Set(), r.has(l)) continue;
        r.add(l), as(l, t, r);
      } else t === a && je.ensure().schedule(t, i);
    }
}
let jt = null;
function pi({ deps: e, dv: t }) {
  return t === null || t.some((r, n) => (
    /** @type {Value[]} */
    e[n].wv !== r
  ));
}
function wl(e) {
  return (e & 4194304) === 0 && (e & 32784) !== 32784 ? !1 : Ee !== null && Ee === ie;
}
function ls(e) {
  var t = ae, r = $e, n = Jt, i = Pe, s = B, a = Qe, l = Ne, u = Ke, d = Bt, o = e.f;
  ae = /** @type {null | Value[]} */
  null, $e = 0, Jt = null, Pe = null, B = (o & 96) === 0 ? e : null, Qe = null, Sr(e.ctx), Ke = !1, Bt = ++Yt;
  var c = jt;
  jt = null;
  try {
    e.f |= 2097152;
    var h = (
      /** @type {Function} */
      e.fn
    ), E = h();
    if (e.f |= 32768, Ei(e, o, E, !1), Pi() && Pe !== null && !Ke && // bail out if the effect didn't read anything
    (ae !== null || $e > 0) && (e.f & 6146) === 0)
      for (var x = 0; x < /** @type {Source[]} */
      Pe.length; x++)
        as(
          Pe[x],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if (Yt++, s.deps !== null)
        for (let v = 0; v < r; v += 1)
          s.deps[v].rv = Yt;
      if (t !== null)
        for (const v of t)
          v.rv = Yt;
      Pe !== null && (i === null ? i = Pe : i.push(.../** @type {Source[]} */
      Pe));
    }
    return E;
  } catch (v) {
    var D = v;
    try {
      D = Fa(v);
    } finally {
      Ei(e, o, D, D === v);
    }
    return D;
  } finally {
    jt?.signal, e.f ^= 2097152, ae = t, $e = r, Jt = n, Pe = i, B = s, Qe = a, Sr(l), Ke = u, Bt = d, jt = c;
  }
}
function Ei(e, t, r, n) {
  var i = e.deps, s = $e + (ae === null ? 0 : ae.length), a = e.dv;
  if ((e.f & 16384) === 0) {
    if ((t & 2) !== 0 && dt) {
      for (var l = 0, u = 0; u < s; u++) {
        var d = u < $e ? (
          /** @type {Value[]} */
          i[u]
        ) : (
          /** @type {Value[]} */
          ae[u - $e]
        );
        l = Math.max(l, hs(d));
      }
      rs = {
        v: r,
        wv: l,
        e: n,
        assigned: (t & 67108864) !== 0
      };
      return;
    }
    if ((t & 2) !== 0 && j === null && Tt !== null && Tt.next !== null && us(
      /** @type {Derived} */
      e,
      t
    ), ae === null && j === null && a !== null && s === i?.length && e.edges === i && (t & 4194320) === 0) {
      for (var o = 0; o < s; o++) a[o] = i[o].wv;
      a.length !== s && (a.length = s), (t & 2) !== 0 && os(
        /** @type {Derived} */
        e,
        r,
        n
      );
      return;
    }
    bl(e, t, s, r, n);
  }
}
function os(e, t, r) {
  var n = e.f & -67108865;
  (r || (n & 8388608) !== 0 || !e.equals(t)) && (e.v = t, e.wv = Gn(!0), n = r ? n | 8388608 : n & -8388609), e.f = n, Tr(e);
}
function bl(e, t, r, n, i) {
  var s = wl(t);
  if (j !== null && (t & 2) !== 0) {
    var a = j.get(
      /** @type {Derived} */
      e
    );
    a !== void 0 && a.wv !== /** @type {Derived} */
    e.wv && (s = !0);
  }
  var l = e.deps, u = l;
  (ae !== null || $e !== l?.length) && (u = $e === 0 ? ae : (
    /** @type {Value[]} */
    l.slice(0, $e).concat(ae ?? [])
  ));
  for (var d = !s && j === null && e.dv !== null ? e.dv : [], o = 0; o < r; o++) {
    var c = (
      /** @type {Value[]} */
      u[o]
    );
    d[o] = Tl(c), j !== null && (t & 2) !== 0 && (d[o] !== c.wv || (c.f & 1026) === 2) && (s = !0);
  }
  d.length !== r && (d.length = r), !s && j !== null && (t & 2) !== 0 && us(
    /** @type {Derived} */
    e,
    t
  );
  var h = s || ds(e), E = ll() && (e.f & 512) !== 0, x = e.edges;
  if (s && x !== null) {
    if (ae !== null) {
      e.edges = x = x.slice();
      for (c of ae)
        tr.call(x, c) || (x.push(c), E && (c.reactions ??= []).push(e));
    }
  } else if (!h && x === l) {
    if (x !== null)
      for (o = $e; o < x.length; o++) Br(e, x[o]);
    if (E && ae !== null)
      for (c of ae) (c.reactions ??= []).push(e);
    e.edges = u;
  } else {
    var D = new Set(u);
    if (h)
      for (var v = Tt; v !== null; v = v.next)
        for (c of v.records?.get(e)?.deps ?? []) D.add(c);
    var O = h ? Array.from(D) : u;
    for (c of x ?? [])
      D.delete(c) || Br(e, c);
    if (E)
      for (c of D) (c.reactions ??= []).push(e);
    e.edges = O;
  }
  if (s) {
    var R = (
      /** @type {Batch} */
      Ee
    );
    (R.records ??= /* @__PURE__ */ new Map()).set(
      e,
      (t & 2) !== 0 ? {
        deps: u,
        dv: d,
        v: n,
        e: i,
        wv: Rl(
          /** @type {Derived} */
          e,
          R,
          n,
          i
        ),
        ac: jt
      } : { deps: u, dv: d, ac: jt }
    );
  } else
    e.deps = u, e.dv = d, (t & 2) !== 0 && (os(
      /** @type {Derived} */
      e,
      n,
      i
    ), Ee?.records?.delete(e));
}
function us(e, t) {
  var r = e.dv;
  if (
    // no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
    !(r === null || r.length === 0 || // an assigned value isn't a run, see `get_view`
    (t & 67108864) !== 0)
  )
    for (var n, i = Tt; i !== null; i = i.next)
      i !== Ee && !i.records?.has(e) && (n ??= {
        deps: e.deps,
        dv: r.slice(),
        v: e.v,
        wv: e.wv,
        e: (t & 8388608) !== 0
      }, (i.records ??= /* @__PURE__ */ new Map()).set(e, n));
}
function Tl(e) {
  if (j === null) return e.wv;
  if ((e.f & 2) !== 0) {
    var t = (
      /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
      Mt
    ), r = t.get(
      /** @type {Derived} */
      e
    );
    return r !== void 0 ? r.wv : Jt?.get(
      /** @type {Derived} */
      e
    ) ?? -1;
  }
  return (j.get(e) ?? e).wv;
}
function Rl(e, t, r, n) {
  if (!n) {
    var i = (
      /** @type {DerivedRecord | undefined} */
      t.get_record(e)
    );
    if (i !== void 0 && !i.e && e.equals.call(i, r))
      return i.wv;
    if ((e.f & 8388608) === 0 && e.equals(r)) return e.wv;
  }
  return Gn(!0);
}
function fs(e, t) {
  if (e.deps = t.deps, e.dv = (e.f & 2) !== 0 ? t.dv.slice() : t.dv, (e.f & 2) !== 0) {
    var r = (
      /** @type {Derived} */
      e
    );
    r.v = t.v, r.wv = /** @type {number} */
    t.wv, r.f = (t.e ? r.f | 8388608 : r.f & -8388609) & -67108865, Tr(r);
  }
  e.ac = t.ac ?? null, t.ac = null;
}
function ds(e) {
  for (var t = Tt; t !== null; t = t.next)
    if (t.records?.has(e)) return !0;
  return !1;
}
function xl(e) {
  var t = e.edges, r = e.deps;
  if (!(t === r || ds(e))) {
    for (
      var n of
      /** @type {Value[]} */
      t
    )
      (r === null || !tr.call(r, n)) && Br(e, n);
    e.edges = r;
  }
}
function cs(e, t) {
  var r = e.reactions ??= [];
  tr.call(r, t) || r.push(t);
}
function Br(e, t) {
  let r = t.reactions;
  if (r !== null) {
    var n = Ra.call(r, e);
    if (n !== -1) {
      var i = r.length - 1;
      i === 0 ? r = t.reactions = null : (r[n] = r[i], r.pop());
    }
  }
  if (r === null && (t.f & 2) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (ae === null || !tr.call(ae, t))) {
    var s = (
      /** @type {Derived} */
      t
    );
    (s.f & 512) !== 0 && (s.f ^= 512, Mt?.delete(s)), s.v !== pe && Tr(s), Wa(s), jn(s);
  }
}
function jn(e) {
  var t = e.edges;
  if (t !== null)
    for (var r = 0; r < t.length; r++)
      Br(e, t[r]);
}
function gr(e) {
  var t = e.f;
  if ((t & 16384) === 0) {
    Ce(e, 1024);
    var r = U;
    U = e;
    try {
      if ((t & 16777232) !== 0 ? dl(e) : zn(e), Ji(e), (e.f & 16384) !== 0) return;
      var n = ls(e);
      e.teardown = typeof n == "function" ? n : null, (t & 96) === 0 && (e.wv = pr);
      var i;
      Mi && Va && (e.f & 2048) !== 0 && e.edges;
    } finally {
      U = r;
    }
  }
}
function f(e) {
  var t = e.f, r = (t & 2) !== 0, n = !1, i = null;
  if (B !== null && !Ke) {
    var s = U !== null && (U.f & 16384) !== 0;
    if (!s && (Qe === null || !Qe.has(e))) {
      n = r && (e.f & 512) === 0 && (B.f & 512) !== 0;
      var a = B.deps;
      if ((B.f & 2097152) !== 0)
        e.rv < Yt && (e.rv = Yt, ae === null && a !== null && a[$e] === e ? $e++ : ae === null ? ae = [e] : ae.push(e));
      else {
        i = B;
        var l = B.edges;
        (l === null || !tr.call(l, e)) && (B.edges = l === null ? [e] : [...l, e]), cs(e, B);
      }
    }
  }
  if (dt) {
    var u = _s(e);
    if (u !== void 0) {
      if (u.e) throw u.v;
      return u.v;
    }
  }
  var d;
  if (r) {
    var o = (
      /** @type {Derived} */
      e
    ), c = (o.f & 32768) === 0;
    if (n && (o.f |= 512), (t & 512) === 0 && !c && et === 0) {
      et = 1;
      try {
        j === null ? hr(o) : d = kr(o);
      } finally {
        El();
      }
    } else j === null ? hr(o) : d = kr(o);
    if (d !== void 0 && (o.f & 512) === 0 && B !== null && !Ke && (B.f & 2097152) !== 0) {
      var h = (Jt ??= /* @__PURE__ */ new Map()).get(o);
      Jt.set(o, h === void 0 || h === d.wv ? d.wv : -1);
    }
    n && !c && (Gi(o), vs(o));
  } else j !== null && (d = j.get(e));
  if (i !== null && yl(i, e, d === void 0 ? e.wv : d.wv), d !== void 0 && d !== e) {
    if (d.e) throw d.v;
    return d.v;
  }
  if ((e.f & 8388608) !== 0)
    throw e.v;
  return e.v;
}
function yl(e, t, r) {
  var n = ss(e), i = n.deps;
  n.dv !== null && (i === null || !tr.call(i, t)) && (n.deps = i === null ? [t] : [...i, t], n.dv.push(r));
}
function vs(e) {
  if (e.f |= 512, e.edges !== null)
    for (const t of e.edges)
      cs(t, e), (t.f & 2) !== 0 && (t.f & 512) === 0 && (Gi(
        /** @type {Derived} */
        t
      ), vs(
        /** @type {Derived} */
        t
      ));
}
function _s(e) {
  var t = e.wv > jr ? void 0 : se?.reverted_values.get(e);
  if ((e.f & 2) === 0) return t;
  var r = (
    /** @type {Derived} */
    e
  ), n = (se ?? Ir()).derived_cache, i = n.get(r);
  if (i !== void 0) return i;
  var s = t ?? j?.get(r), a = s === void 0 ? (r.f & 67108864) !== 0 : s.assigned, l = s === void 0 && !a ? r.dv : null, u = r.deps ?? [], d = a || l !== null, o = l?.length ?? u.length;
  s ??= {
    v: r.v,
    wv: r.wv,
    e: (r.f & 8388608) !== 0,
    assigned: (r.f & 67108864) !== 0
  };
  for (var c = 0; d && c < o; c++) {
    var h = hs(u[c]);
    d = l === null ? h <= s.wv : h === l[c];
  }
  return d ? i = s : (Kr(r), i = rs, s.wv < i.wv && !s.e && !i.e && r.equals.call(s, i.v) && (i.wv = s.wv)), n.set(r, i), i;
}
function hs(e) {
  return (_s(e) ?? j?.get(e) ?? e).wv;
}
function ps(e) {
  var t = Ke;
  try {
    return Ke = !0, e();
  } finally {
    Ke = t;
  }
}
function on(e) {
  return (j?.get(e) ?? e).v;
}
function gi(e) {
  var t = dt && e.wv <= jr ? se?.reverted_values.get(e) : void 0;
  return (t ?? j?.get(e) ?? e).v;
}
function Je(e) {
  if (typeof e != "object" || e === null || Wt in e || ki in e)
    return e;
  const t = Yi(e);
  if (t !== ya && t !== Ca)
    return e;
  var r = /* @__PURE__ */ new Map(), n = Hr(e), i = /* @__PURE__ */ H(0), s = Bt, a = (u) => {
    if (Bt === s)
      return u();
    var d = B, o = Bt;
    tt(null), hi(s);
    var c = u();
    return tt(d), hi(o), c;
  };
  n && r.set("length", /* @__PURE__ */ H(
    /** @type {any[]} */
    e.length
  ));
  var l = (u, d) => a(() => {
    var o = d?.writable ? d.value : pe, c = /* @__PURE__ */ H(o);
    try {
      c.v = Je(o);
    } catch {
    }
    return c;
  });
  return new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(u, d, o) {
        (!("value" in o) || o.configurable === !1 || o.enumerable === !1 || o.writable === !1) && Ma(), ur(i);
        var c = r.get(d);
        return c === void 0 ? a(() => {
          var h = /* @__PURE__ */ H(o.value);
          return r.set(d, h), h;
        }) : gt(c, o.value, !0), !0;
      },
      deleteProperty(u, d) {
        ur(i);
        var o = r.get(d);
        return o === void 0 && d in u && (o = l(d, mt(u, d)), r.set(d, o)), o !== void 0 && (gt(o, pe), ui(i)), !0;
      },
      get(u, d, o) {
        if (d === Wt)
          return e;
        var c = r.get(d), h = d in u;
        if (c === void 0 && (!h || mt(u, d)?.writable) && (c = a(() => {
          var x = Je(h ? u[d] : pe), D = /* @__PURE__ */ H(x);
          return D;
        }), r.set(d, c)), c !== void 0) {
          var E = f(c);
          return E === pe ? void 0 : E;
        }
        return Reflect.get(u, d, o);
      },
      getOwnPropertyDescriptor(u, d) {
        this.has?.(u, d);
        var o = Reflect.getOwnPropertyDescriptor(u, d), c = r.get(d);
        if (c !== void 0) {
          var h = f(c);
          if (h === pe)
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
      has(u, d) {
        if (d === Wt)
          return !0;
        var o = r.get(d), c = o === void 0 && Reflect.has(u, d);
        if (o !== void 0 || (U !== null || B !== null) && (!c || mt(u, d)?.writable)) {
          o === void 0 && (o = a(() => {
            var E = c ? Je(u[d]) : pe, x = /* @__PURE__ */ H(E);
            return x;
          }), r.set(d, o));
          var h = f(o);
          return h !== pe;
        }
        return c;
      },
      set(u, d, o, c) {
        ur(i);
        var h = r.get(d), E = d in u;
        if (n && d === "length")
          for (var x = o; x < on(
            /** @type {Source<number>} */
            h
          ); x += 1) {
            var D = r.get(x + "");
            D === void 0 && x in u && (D = l(x + "", mt(u, x)), r.set(x + "", D)), D !== void 0 && gt(D, pe);
          }
        var v = mt(u, d);
        if (h === void 0)
          (!E || v?.writable) && (h = l(d, v), gt(h, Je(o)), r.set(d, h));
        else {
          E = on(h) !== pe;
          var O = a(() => Je(o));
          gt(h, O);
        }
        if (v?.set && v.set.call(c, o), !E) {
          if (n && typeof d == "string") {
            var R = (
              /** @type {Source<number>} */
              r.get("length")
            ), A = Number(d);
            Number.isInteger(A) && A >= on(R) && gt(R, A + 1);
          }
          ui(i);
        }
        return !0;
      },
      ownKeys(u) {
        f(i);
        var d = Reflect.ownKeys(u).filter((h) => {
          var E = r.get(h);
          return E === void 0 || gi(E) !== pe;
        });
        for (var [o, c] of r)
          gi(c) !== pe && !(o in u) && d.push(o);
        return d;
      },
      setPrototypeOf() {
        Ya();
      }
    }
  );
}
function mi(e) {
  try {
    if (e !== null && typeof e == "object" && Wt in e)
      return e[Wt];
  } catch {
  }
  return e;
}
function Es(e, t) {
  return Object.is(mi(e), mi(t));
}
var wi, gs = Bi, ms = Bi;
function Cl() {
  if (wi === void 0) {
    wi = window;
    var e = Element.prototype, t = Node.prototype, r = Text.prototype;
    gs = mt(t, "firstChild").get, ms = mt(t, "nextSibling").get, li(e) && (e[gn] = void 0, e[Oi] = null, e[mn] = void 0, e.__e = void 0), li(r) && (r[wn] = void 0);
  }
}
function Nl(e) {
  return document.createTextNode(e);
}
function mr() {
  return document.createTextNode("");
}
function er() {
  return document.createTextNode("");
}
// @__NO_SIDE_EFFECTS__
function Nt(e) {
  return (
    /** @type {TemplateNode | null} */
    gs.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function rt(e) {
  return (
    /** @type {TemplateNode | null} */
    ms.call(e)
  );
}
function w(e, t) {
  if (!M)
    return /* @__PURE__ */ Nt(e);
  var r = /* @__PURE__ */ Nt(Y);
  if (r === null)
    r = /** @type {TemplateNode} */
    ut(Y, mr());
  else if (t && nt(r) !== wr) {
    var n = mr();
    return Dt(r, n), Ie(n), n;
  }
  return t && Wr(
    /** @type {Text} */
    r
  ), Ie(r), r;
}
function qe(e, t = !1) {
  if (!M) {
    var r = /* @__PURE__ */ Nt(e);
    return Al(r) && Vt(r) === "" ? /* @__PURE__ */ rt(r) : r;
  }
  if (t) {
    if (nt(Y) !== wr) {
      var n = mr();
      return Y && Dt(Y, n), Ie(n), n;
    }
    Wr(
      /** @type {Text} */
      Y
    );
  }
  return Y;
}
function T(e, t = !1) {
  if (!M)
    return /* @__PURE__ */ Nt(e);
  var r = w(e, t);
  return p(e), r;
}
function _(e, t = 1, r = !1) {
  let n = M ? Y : e;
  for (var i; t--; )
    i = n, n = /** @type {TemplateNode} */
    /* @__PURE__ */ rt(n);
  if (!M)
    return n;
  if (r) {
    if (nt(n) !== wr) {
      var s = mr();
      return n === null ? i && Fl(i, s) : Dt(n, s), Ie(s), s;
    }
    Wr(
      /** @type {Text} */
      n
    );
  }
  return Ie(n), n;
}
function ws(e) {
  e.textContent = "";
}
function bs() {
  if (wt === null) return !1;
  var e = (
    /** @type {Effect} */
    U.f
  );
  return (e & 32768) !== 0;
}
function Ts(e, t, r) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElement(e)
  );
}
function Pr() {
  return document.createDocumentFragment();
}
function Dl(e = "") {
  return document.createComment(e);
}
function Rs(e, t, r = "") {
  if (t.startsWith("xlink:")) {
    e.setAttributeNS("http://www.w3.org/1999/xlink", t, r);
    return;
  }
  return e.setAttribute(t, r);
}
function Wr(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && nt(t) === wr; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
function Al(e) {
  return e instanceof Comment;
}
function nt(e) {
  if (e != null)
    return e.nodeType;
}
function Wn(e) {
  return e.nodeName;
}
function xs(e) {
  return (
    /** @type {TemplateNode | null} */
    e.lastChild
  );
}
function ys(e) {
  return (
    /** @type {TemplateNode | null} */
    e.parentNode
  );
}
function ut(e, t) {
  return e.appendChild(t);
}
function Dt(e, t) {
  e.before(t);
}
function Fl(e, t) {
  e.after(t);
}
function Zn(e) {
  e.remove();
}
function Sl(e, t) {
  return (
    /** @type {ChildNode} */
    e.removeChild(t)
  );
}
function kl(e, t) {
  e.nodeValue = t;
}
function Vt(e) {
  return e.nodeValue;
}
function Zr(e, t) {
  return e.getAttribute(t);
}
function Jr(e, t) {
  e.removeAttribute(t);
}
function Ol(e, t) {
  return e.hasAttribute(t);
}
function $l(e, t) {
  e.innerHTML = t;
}
function Il(e, t) {
  return document.importNode(e, t);
}
function Ll(e, t, r, n) {
  e.addEventListener(t, r, n);
}
function Ml(e, t, r, n) {
  e.style.setProperty(t, r, n);
}
function Yl(e, t) {
  e.style.removeProperty(t);
}
function Bl(e, t) {
  e.style.cssText = t;
}
function Pl(e, t, r) {
  e.classList.toggle(t, r);
}
Cl();
const Vl = "5";
typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(Vl);
const zl = ":host{display:block}.bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.bar.start{justify-content:flex-start;gap:8px}.tabs{display:flex;gap:6px;flex-wrap:wrap}.tab{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid transparent;background:transparent;color:var(--nx-muted, #697584);font:inherit;cursor:pointer}.tab:hover{color:var(--nx-ink, #18222e)}.tab.active{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);font-weight:600}.panel{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px}h2,h3{margin:0 0 10px;font-size:1.05rem}.detail-title{font-size:1.2rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:14px}.card{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);display:flex;flex-direction:column;gap:2px;color:var(--nx-muted, #697584)}.num{font-size:1.8rem;font-weight:700;color:var(--nx-ink, #18222e)}.kv{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:6px 18px;margin:0}.kv dt{color:var(--nx-muted, #697584)}.kv dd{margin:0;overflow-wrap:anywhere}.mono{font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.9em}.muted{color:var(--nx-muted, #697584)}.small{font-size:.85em;margin:8px 0 0}.list{margin:0;padding-left:18px}.badge{display:inline-block;padding:2px 10px;border-radius:99px;font-size:.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e)}.badge.ok{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854)}.badge.warn{background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117)}.badge.bad{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e)}.meters{display:grid;gap:14px;margin-bottom:14px}.meter{height:10px;border-radius:99px;background:var(--nx-line, #e2e7ec);overflow:hidden;margin-top:4px}.meter span{display:block;height:100%;background:var(--nx-accent, #286854)}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top}th{color:var(--nx-muted, #697584);font-weight:600;font-size:.85rem}.link{display:inline-flex;align-items:flex-start;background:none;border:0;padding:0;min-height:44px;font:inherit;font-weight:600;color:var(--nx-accent, #286854);cursor:pointer;text-align:left}.link:hover{text-decoration:underline}.alert{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px}.alert p{margin:0 0 8px}.btn{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer}.btn:hover{border-color:var(--nx-accent, #286854)}.btn:focus-visible,.tab:focus-visible,.link:focus-visible,select:focus-visible,.log:focus-visible{outline:2px solid var(--nx-accent, #286854);outline-offset:2px}.tail{display:flex;align-items:center;gap:8px;color:var(--nx-muted, #697584)}select{min-height:36px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;padding:0 8px}.log{margin:10px 0 0;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--nx-bg, #f5f6f8);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius-sm, 8px);padding:12px;font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.85rem}";
let ir = null;
function Hl(e) {
  e && (ir || (ir = new CSSStyleSheet(), ir.replaceSync(zl)), e.adoptedStyleSheets.includes(ir) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, ir]));
}
function Ul(e) {
  return class extends e {
    constructor() {
      super(), Hl(this.$$shadowRoot ?? this.shadowRoot);
    }
  };
}
const Gl = ["touchstart", "touchmove"];
function ql(e) {
  return Gl.includes(e);
}
const ar = /* @__PURE__ */ Symbol("events"), un = /* @__PURE__ */ Symbol("propagation stopped at"), Cs = /* @__PURE__ */ new Set(), Nn = /* @__PURE__ */ new Set();
function ot(e, t, r) {
  (t[ar] ??= {})[e] = r;
}
function Ns(e) {
  for (var t = 0; t < e.length; t++)
    Cs.add(e[t]);
  for (var r of Nn)
    r(e);
}
const yr = /* @__PURE__ */ new Map();
function Kl(e) {
  var t = /* @__PURE__ */ new Set(), r = (n) => {
    for (var i = 0; i < n.length; i++) {
      var s = n[i];
      if (!t.has(s)) {
        t.add(s);
        var a = ql(s);
        for (const d of [e, document]) {
          var l = yr.get(d);
          l === void 0 && (l = /* @__PURE__ */ new Map(), yr.set(d, l));
          var u = l.get(s);
          u === void 0 ? (d.addEventListener(s, bi, { passive: a }), l.set(s, 1)) : l.set(s, u + 1);
        }
      }
    }
  };
  return r(Ur(Cs)), Nn.add(r), () => {
    for (var n of t)
      for (const a of [e, document]) {
        var i = (
          /** @type {Map<string, number>} */
          yr.get(a)
        ), s = (
          /** @type {number} */
          i.get(n)
        );
        --s == 0 ? (a.removeEventListener(n, bi), i.delete(n), i.size === 0 && yr.delete(a)) : i.set(n, s);
      }
    Nn.delete(r);
  };
}
let fn = null, dn = !1;
function bi(e) {
  var t = this, r = e.cancelBubble;
  if (!(r && e[un] === t)) {
    r || delete e[un];
    var n = (
      /** @type {Node} */
      t.ownerDocument
    ), i = e.type, s = e.composedPath?.() || [], a = (
      /** @type {null | Element} */
      s[0] || e.target
    );
    fn = e, dn || (dn = !0, setTimeout(() => {
      dn = !1, fn = null;
    }));
    var l = 0, u = fn === e && e[ar];
    if (u) {
      var d = s.indexOf(u);
      if (d !== -1 && (t === document || t === /** @type {any} */
      window)) {
        e[ar] = t;
        return;
      }
      var o = s.indexOf(t);
      if (o === -1)
        return;
      d <= o && (l = d);
    }
    if (a = /** @type {Element} */
    s[l] || e.target, a !== t) {
      _r(e, "currentTarget", {
        configurable: !0,
        get() {
          return a || n;
        }
      });
      var c = B, h = U;
      tt(null), Ct(null);
      try {
        for (var E, x = []; a !== null && a !== t; ) {
          try {
            var D = a[ar]?.[i];
            D != null && (!/** @type {any} */
            a.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e.target === a) && D.call(a, e);
          } catch (v) {
            E ? x.push(v) : E = v;
          }
          if (e.cancelBubble) {
            r || (e[un] = t);
            break;
          }
          l++, a = l < s.length ? (
            /** @type {Element} */
            s[l]
          ) : null;
        }
        if (E) {
          for (let v of x)
            queueMicrotask(() => {
              throw v;
            });
          throw E;
        }
      } finally {
        a = null, e[ar] = t, delete e.currentTarget, tt(c), Ct(h);
      }
    }
  }
}
const jl = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function Wl(e) {
  return (
    /** @type {string} */
    jl?.createHTML(e) ?? e
  );
}
function Zl(e) {
  var t = Ts("template");
  return $l(t, Wl(e.replaceAll("<!>", "<!---->"))), t.content;
}
function xt(e, t) {
  var r = (
    /** @type {Effect} */
    U
  );
  r.nodes === null && (r.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function y(e, t) {
  var r = (t & ga) !== 0, n, i = !e.startsWith("<!>");
  return () => {
    if (M)
      return xt(Y, null), Y;
    n === void 0 && (n = Zl(i ? e : "<!>" + e), r || (n = /** @type {TemplateNode} */
    /* @__PURE__ */ Nt(n)));
    var s = (
      /** @type {TemplateNode} */
      Il(n, !0)
    );
    if (r) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Nt(s)
      ), l = (
        /** @type {TemplateNode} */
        xs(s)
      );
      xt(a, l);
    } else
      xt(s, s);
    return s;
  };
}
function Dn(e = "") {
  if (!M) {
    var t = Nl(e + "");
    return xt(t, t), t;
  }
  var r = Y;
  return nt(r) !== wr ? (Dt(r, r = mr()), Ie(r)) : Wr(
    /** @type {Text} */
    r
  ), xt(r, r), r;
}
function cn() {
  if (M)
    return xt(Y, null), Y;
  var e = Pr(), t = Dl(""), r = er();
  return ut(e, t), ut(e, r), xt(t, r), e;
}
function m(e, t) {
  if (M) {
    var r = (
      /** @type {Effect & { nodes: EffectNodes }} */
      U
    );
    ((r.f & 32768) === 0 || r.nodes.end === null) && (r.nodes.end = Y), zr();
    return;
  }
  e !== null && Dt(
    e,
    /** @type {Node} */
    t
  );
}
var Jl = 589824;
class Xl {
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
  #y = !1;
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
    U.b, this.transform_error = i ?? this.parent?.transform_error ?? ((s) => s), this.#s = Vn(() => {
      if (M) {
        const s = $n(
          /** @type {TemplateNode} */
          this.#r
        );
        if (zr(), s.startsWith(bn)) {
          const l = JSON.parse(s.slice(bn.length));
          this.#d(l);
        } else
          this.#v();
      } else
        this.#p();
    }, Jl), M && (this.#e = Y);
  }
  #v() {
    var t = M;
    try {
      this.#a = Rt(() => this.#i(this.#e));
    } catch (r) {
      t && Xe(!0), this.error(r);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #d(t) {
    const r = this.#t.failed, { reset: n, invoke_onerror: i } = this.#h(t);
    Pn(i), r && (this.#l = Rt(() => {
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
          Ta();
          return;
        }
        r = !0, n && Pa(), this.#l !== null && Qt(this.#l, () => {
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
          Gr(a, this.#s && this.#s.parent);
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
      this.local_pending_count = 0, this.#a = Rt(() => {
        this.#i(this.#e);
      });
      const n = In ? this.#t.pending : void 0;
      var t = je.ensure(), r;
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
    var r = U, n = B, i = Ne;
    Ct(this.#s), tt(this.#s), Sr(this.#s.ctx);
    try {
      return je.ensure(), t();
    } finally {
      Ct(r), tt(n), Sr(i);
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
    this.is_pending = !1, this.#n && Qt(this.#n, () => {
      this.#n = null;
    }), this.#u && (Dt(this.#e, this.#u), this.#u = null);
  }
  /**
   * @param {Effect[]} queue
   */
  queue_effects(t) {
    for (const r of this.#f)
      Ce(r, 2048), t.push(r);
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
  (e[wn] ??= Vt(e)) && (e[wn] = r, kl(e, `${r}`));
}
function Ds(e, t) {
  return As(e, t);
}
function Ql(e, t) {
  t.intro = t.intro ?? !1;
  const r = t.target, n = M, i = Y;
  try {
    for (var s = /* @__PURE__ */ Nt(r); s && (nt(s) !== br || Vt(s) !== Ii); )
      s = /* @__PURE__ */ rt(s);
    if (!s)
      throw yt;
    Xe(!0), Ie(
      /** @type {Comment} */
      s
    );
    const a = As(e, { ...t, anchor: s });
    return Xe(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== yt && console.warn("Failed to hydrate: ", a), t.recover === !1 && La(), ws(r), Xe(!1), Ds(e, t);
  } finally {
    Xe(n), Ie(i);
  }
}
function As(e, t) {
  return eo(e, t);
}
function eo(e, { target: t, anchor: r, props: n = {}, events: i, context: s, intro: a = !0, transformError: l, renderer: u }) {
  var d = void 0, o = fl(() => {
    var c = r ?? /** @type {Text} */
    ut(
      /** @type {Node} */
      t,
      er()
    );
    new Xl(
      /** @type {TemplateNode} */
      c,
      {
        pending: () => {
        }
      },
      (E) => {
        Mn({});
        var x = (
          /** @type {ComponentContext} */
          Ne
        );
        if (s && (x.c = s), i && (n.$$events = i), M && xt(
          /** @type {TemplateNode} */
          E,
          null
        ), d = e(E, n) || Bn(), M && (U.nodes.end = Y, Y === null || nt(Y) !== br || Vt(Y) !== On))
          throw Vr(), yt;
        Yn();
      },
      l
    );
    var h = u ? null : Kl(
      /** @type {EventTarget} */
      t
    );
    return () => {
      if (h?.(), c !== r) {
        var E = ys(
          /** @type {Node} */
          c
        );
        E && Sl(
          E,
          /** @type {ChildNode} */
          c
        );
      }
    };
  });
  return An.set(d, o), d;
}
let An = /* @__PURE__ */ new WeakMap();
function to(e, t) {
  const r = An.get(e);
  return r ? (An.delete(e), r(t)) : Promise.resolve();
}
class ro {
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
    this.anchor = t, this.#s = r, this.#a = Ui;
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
        Mr(n), this.#i.delete(r);
      else {
        var i = this.#t.get(r);
        i && (Mr(i.effect), this.#r.set(r, i.effect), this.#t.delete(r), Zn(
          /** @type {ChildNode} */
          xs(i.fragment)
        ), Dt(this.anchor, i.fragment), n = i.effect, n.f &= -33554433);
      }
      this.#l(t);
      for (const [s, a] of this.#r) {
        if (s === r || this.#i.has(s)) continue;
        const l = () => {
          if (Array.from(this.#e.values()).includes(s)) {
            var d = Pr();
            ts(a, d), ut(d, er()), this.#t.set(s, { effect: a, fragment: d });
          } else
            ze(a);
          this.#i.delete(s), this.#r.delete(s);
        };
        this.#s || !n ? (this.#i.add(s), Qt(a, l, !1)) : l();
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
      ie
    ), i = bs();
    if (r && !this.#r.has(t) && !this.#t.has(t))
      if (i) {
        var s = Pr(), a = er();
        ut(s, a);
        var l = Rt(() => r(a));
        l.f |= 33554432, n.unskip_new_effect(l), this.#t.set(t, { effect: l, fragment: s });
      } else
        this.#r.set(
          t,
          Rt(() => r(this.anchor))
        );
    if (this.#e.set(n, t), i) {
      for (const [d, o] of this.#r)
        d === t ? n.unskip_effect(o) : n.skip_effect(o);
      for (const [d, o] of this.#t)
        d === t ? n.unskip_effect(o.effect) : n.skip_effect(o.effect);
      n.oncommit(this.#n), n.ondiscard(this.#l);
    } else if (M && (this.anchor = Y), this.#n(n), n !== null && n.has_skipped_branches) {
      var u = this.#r.get(t);
      u !== void 0 && n.unskip_effect(u);
    }
  }
}
function ne(e, t, r = !1) {
  var n;
  M && (n = Y, zr());
  var i = new ro(e), s = r ? 65536 : 0;
  function a(l, u) {
    if (M) {
      var d = $n(
        /** @type {TemplateNode} */
        n
      );
      if (l !== parseInt(d.substring(1))) {
        var o = Tn();
        Ie(o), i.anchor = o, Xe(!1), i.ensure(l, u), Xe(!0);
        return;
      }
    }
    i.ensure(l, u);
  }
  Vn(() => {
    var l = !1;
    t((u, d = 0) => {
      l = !0, a(d, u);
    }), l || a(-1, null);
  }, s);
}
const Ti = [...` 	
\r\f \v\uFEFF`];
function no(e, t, r) {
  var n = e == null ? "" : "" + e;
  if (t && (n = n ? n + " " + t : t), r) {
    for (var i of Object.keys(r))
      if (r[i])
        n = n ? n + " " + i : i;
      else if (n.length)
        for (var s = i.length, a = 0; (a = n.indexOf(i, a)) >= 0; ) {
          var l = a + s;
          (a === 0 || Ti.includes(n[a - 1])) && (l === n.length || Ti.includes(n[l])) ? n = (a === 0 ? "" : n.substring(0, a)) + n.substring(l + 1) : a = l;
        }
  }
  return n === "" ? null : n;
}
function Ri(e, t = !1) {
  var r = t ? " !important;" : ";", n = "";
  for (var i of Object.keys(e)) {
    var s = e[i];
    s != null && s !== "" && (n += " " + i + ": " + s + r);
  }
  return n;
}
function io(e, t) {
  if (t) {
    var r = "", n, i;
    return Array.isArray(t) ? (n = t[0], i = t[1]) : n = t, n && (r += Ri(n)), i && (r += Ri(i, !0)), r = r.trim(), r === "" ? null : r;
  }
  return String(e);
}
function bt(e, t) {
  return t;
}
function so(e, t, r) {
  for (var n = [], i = t.length, s, a = 0; a < i; a++) {
    let o = t[a];
    Qt(
      o,
      () => {
        if (s) {
          if (s.pending.delete(o), s.done.add(o), s.pending.size === 0) {
            var c = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            Fn(e, Ur(s.done)), c.delete(s), c.size === 0 && (e.outrogroups = null);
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
      var u = (
        /** @type {Element} */
        r
      ), d = (
        /** @type {Element} */
        ys(u)
      );
      ws(d), ut(d, u), e.items.clear();
    }
    Fn(e, t, !l);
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
function Fs(e) {
  var t = /* @__PURE__ */ new Set();
  for (const r of e.pending.values())
    for (const n of r)
      t.add(
        /** @type {EachItem} */
        e.items.get(n).e
      );
  return t;
}
function Fn(e, t, r = !0) {
  for (var n = e.pending.size > 0 ? Fs(e) : void 0, i = 0; i < t.length; i++) {
    var s = t[i];
    if (n?.has(s)) {
      s.f |= 33554432;
      const a = Pr();
      ts(s, a), s !== e.effect.last && (Ge(e, s.prev, s.next), Ge(e, e.effect.last, s), Ge(e, s, null));
    } else
      ze(t[i], r);
  }
}
function ao(e, t) {
  if (e.outrogroups !== null) {
    for (const r of e.outrogroups)
      if (r.pending.has(t) || r.done.has(t)) return !0;
  }
  return !1;
}
var xi = /* @__PURE__ */ new WeakMap(), yi = {};
function Ci() {
  var e = xi.get(yi);
  if (e) return e;
  var t = er();
  return xi.set(yi, t), t;
}
function Oe(e, t, r, n, i, s = null) {
  var a = e, l = /* @__PURE__ */ new Map(), u = (t & $i) !== 0;
  if (u) {
    var d = (
      /** @type {Element} */
      e
    );
    a = M ? Ie(/* @__PURE__ */ Nt(d)) : (
      /** @type {Text} */
      ut(d, er())
    );
  }
  M && zr();
  var o = null, c = /* @__PURE__ */ Ka(() => {
    var A = r();
    return (
      /** @type {V[]} */
      Hr(A) ? A : A == null ? [] : Ur(A)
    );
  }), h = /* @__PURE__ */ new Map(), E = !0;
  function x(A) {
    if ((R.effect.f & 16384) === 0) {
      R.pending.delete(A);
      var F = f(c);
      R.fallback = o, lo(R, F, a, t, n), o !== null && (F.length === 0 ? (o.f & 33554432) === 0 ? Mr(o) : (o.f ^= 33554432, lr(o, null, a)) : Qt(o, () => {
        o = null;
      })), v();
    }
  }
  function D(A) {
    R.pending.delete(A), (R.effect.f & 16384) === 0 && v();
  }
  function v() {
    for (var A, F = R.effect.last; F !== null; ) {
      var ge = F.prev;
      if ((F.f & 32) !== 0 && F !== o) {
        if ((F.f & 33554432) === 0) break;
        A ??= Fs(R), !A.has(F) && !ao(R, F) && ze(F);
      }
      F = ge;
    }
  }
  var O = Vn(() => {
    var A = (
      /** @type {V[]} */
      f(c)
    ), F = A.length;
    let ge = !1;
    if (M) {
      var We = $n(a) === Li;
      We !== (F === 0) && (a = Tn(), Ie(a), Xe(!1), ge = !0);
    }
    for (var fe = /* @__PURE__ */ new Set(), W = (
      /** @type {Batch} */
      ie
    ), De = bs(), I = 0; I < F; I += 1) {
      M && nt(Y) === br && Vt(Y) === On && (a = /** @type {Comment} */
      Y, ge = !0, Xe(!1));
      var q = A[I], X = n(q, I), K = E ? null : l.get(X);
      K ? (K.v && $r(K.v, q), K.i && $r(K.i, I), De && W.unskip_effect(K.e)) : (K = oo(
        l,
        E ? a : Ci(),
        q,
        X,
        I,
        i,
        t,
        r
      ), E || (K.e.f |= 33554432, De && W.unskip_new_effect(K.e)), l.set(X, K)), fe.add(X);
    }
    if (F === 0 && s && !o && (E ? o = Rt(() => s(a)) : (o = Rt(() => s(Ci())), o.f |= 33554432, De && W.unskip_new_effect(o))), De && o !== null && (F === 0 ? W.unskip_effect(o) : W.skip_effect(o)), F > fe.size && Sa(), M && F > 0 && Ie(Tn()), !E) {
      if (h.set(W, fe), De) {
        for (const [me, we] of l)
          fe.has(me) || W.skip_effect(we.e);
        W.oncommit(x), W.ondiscard(D);
      } else if (x(W), W !== null && W.has_skipped_branches) {
        for (const me of fe) {
          var Ae = l.get(me);
          Ae !== void 0 && W.unskip_effect(Ae.e);
        }
        F === 0 && o !== null && W.unskip_effect(o);
      }
    }
    ge && Xe(!0), f(c);
  }), R = { effect: O, flags: t, items: l, pending: h, outrogroups: null, fallback: o };
  E = !1, M && (a = Y);
}
function sr(e) {
  for (; e !== null && (e.f & 32) === 0; )
    e = e.next;
  return e;
}
function lo(e, t, r, n, i) {
  var s = (n & pa) !== 0, a = t.length, l = e.items, u = sr(e.effect.first), d, o = null, c, h = [], E = [], x, D, v, O;
  if (s)
    for (O = 0; O < a; O += 1)
      x = t[O], D = i(x, O), v = /** @type {EachItem} */
      l.get(D).e, (v.f & 33554432) === 0 && (v.nodes?.a?.measure(), (c ??= /* @__PURE__ */ new Set()).add(v));
  for (O = 0; O < a; O += 1) {
    if (x = t[O], D = i(x, O), v = /** @type {EachItem} */
    l.get(D).e, e.outrogroups !== null)
      for (const q of e.outrogroups)
        q.pending.delete(v), q.done.delete(v);
    if ((v.f & 8192) !== 0 && (Mr(v), s && (v.nodes?.a?.unfix(), (c ??= /* @__PURE__ */ new Set()).delete(v))), (v.f & 33554432) !== 0)
      if (v.f ^= 33554432, v === u)
        lr(v, null, r);
      else {
        var R = o ? o.next : u;
        v === e.effect.last && (e.effect.last = v.prev), v.prev && (v.prev.next = v.next), v.next && (v.next.prev = v.prev), Ge(e, o, v), Ge(e, v, R), lr(v, R, r), o = v, h = [], E = [], u = sr(o.next);
        continue;
      }
    if (v !== u) {
      if (d !== void 0 && d.has(v)) {
        if (h.length < E.length) {
          var A = E[0], F;
          o = A.prev;
          var ge = h[0], We = h[h.length - 1];
          for (F = 0; F < h.length; F += 1)
            lr(h[F], A, r);
          for (F = 0; F < E.length; F += 1)
            d.delete(E[F]);
          Ge(e, ge.prev, We.next), Ge(e, o, ge), Ge(e, We, A), u = A, o = We, O -= 1, h = [], E = [];
        } else
          d.delete(v), lr(v, u, r), Ge(e, v.prev, v.next), Ge(e, v, o === null ? e.effect.first : o.next), Ge(e, o, v), o = v;
        continue;
      }
      for (h = [], E = []; u !== null && u !== v; )
        (d ??= /* @__PURE__ */ new Set()).add(u), E.push(u), u = sr(u.next);
      if (u === null)
        continue;
    }
    (v.f & 33554432) === 0 && h.push(v), o = v, u = sr(v.next);
  }
  if (e.outrogroups !== null) {
    for (const q of e.outrogroups)
      q.pending.size === 0 && (Fn(e, Ur(q.done)), e.outrogroups?.delete(q));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (u !== null || d !== void 0) {
    var fe = [];
    if (d !== void 0)
      for (v of d)
        (v.f & 8192) === 0 && fe.push(v);
    for (; u !== null; )
      (u.f & 8192) === 0 && u !== e.fallback && fe.push(u), u = sr(u.next);
    var W = fe.length;
    if (W > 0) {
      var De = (n & $i) !== 0 && a === 0 ? r : null;
      if (s) {
        for (O = 0; O < W; O += 1) {
          var I = fe[O].nodes?.a;
          I?.measure(), I?.capture_size();
        }
        for (O = 0; O < W; O += 1) fe[O].nodes?.a?.set_position();
        for (O = 0; O < W; O += 1) fe[O].nodes?.a?.set_transform();
      }
      so(e, fe, De);
    }
  }
  s && Pn(() => {
    if (c !== void 0)
      for (v of c)
        v.nodes?.a?.apply();
  });
}
function oo(e, t, r, n, i, s, a, l) {
  var u = (a & _a) !== 0 ? (a & Ea) === 0 ? /* @__PURE__ */ qi(r, !1, !1) : Or(r) : null, d = (a & ha) !== 0 ? Or(i) : null;
  return {
    v: u,
    i: d,
    e: Rt(() => (s(t, u ?? r, d ?? i, l), () => {
      e.delete(n);
    }))
  };
}
function lr(e, t, r) {
  if (e.nodes)
    for (var n = e.nodes.start, i = e.nodes.end, s = t && (t.f & 33554432) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : r; n !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ rt(n)
      );
      if (Dt(s, n), n === i)
        return;
      n = a;
    }
}
function Ge(e, t, r) {
  t === null ? e.effect.first = r : t.next = r, r === null ? e.effect.last = t : r.prev = t;
}
function Sn(e, t, r, n, i, s) {
  var a = (
    /** @type {any} */
    e[gn]
  );
  if (M || a !== r || a === void 0 || // for edge case of `class={undefined}`
  // custom renderers only deal in attributes, so rather than toggling individual classes
  // (which would mean editing the `class` attribute), always set the whole thing
  Ln) {
    var l = no(r, n, s);
    (!M || l !== Zr(e, "class")) && (l == null ? Jr(e, "class") : e.className = l), e[gn] = r;
  } else if (s && i !== s)
    for (var u in s) {
      var d = !!s[u];
      (i == null || d !== !!i[u]) && Pl(
        /** @type {HTMLElement} */
        e,
        u,
        d
      );
    }
  return s;
}
function vn(e, t = {}, r, n) {
  for (var i in r) {
    var s = r[i];
    t[i] !== s && (r[i] == null ? Yl(
      /** @type {HTMLElement} */
      e,
      i
    ) : Ml(
      /** @type {HTMLElement} */
      e,
      i,
      s,
      n
    ));
  }
}
function Ni(e, t, r, n) {
  var i = (
    /** @type {any} */
    e[mn]
  );
  if (M || i !== t || Ln) {
    var s = io(t, n);
    (!M || s !== Zr(e, "style")) && (s == null ? Jr(e, "style") : Bl(
      /** @type {HTMLElement} */
      e,
      s
    )), e[mn] = t;
  } else n && (Array.isArray(n) ? (vn(e, r?.[0], n[0]), vn(e, r?.[1], n[1], "important")) : vn(e, r, n));
  return n;
}
function uo(e, t) {
  t ? Ol(e, "selected") || Rs(e, "selected", "") : Jr(e, "selected");
}
function fo(e, t) {
  var r = e.__defaultValue, n = e.multiple, i = n ? r ?? [] : null;
  if (!(n && !Hr(i))) {
    e.selectedIndex;
    for (var s of e.options) {
      var a = Xt(s);
      uo(
        s,
        n ? (
          /** @type {any[]} */
          i.includes(a)
        ) : Es(a, r)
      );
    }
  }
}
function Ss(e, t, r = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!Hr(t))
      return ba();
    for (var n of e.options)
      n.selected = t.includes(Xt(n));
    return;
  }
  for (n of e.options) {
    var i = Xt(n);
    if (Es(i, t)) {
      n.selected = !0;
      return;
    }
  }
  (!r || t !== void 0) && (e.selectedIndex = -1);
}
function co(e) {
  var t = new MutationObserver((r) => {
    r.every(_o) || ("__defaultValue" in e && fo(e), "__value" in e && Ss(e, e.__value));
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
  }), ol(() => {
    t.disconnect();
  });
}
function vo(e, t, r = t) {
  var n = /* @__PURE__ */ new WeakSet(), i = !0;
  hl(e, "change", (s) => {
    var a = s ? "[selected]" : ":checked", l;
    if (e.multiple)
      l = [].map.call(e.querySelectorAll(a), Xt);
    else {
      var u = e.querySelector(a) ?? // will fall back to first non-disabled option if no option is selected
      e.querySelector("option:not([disabled])");
      l = u && Xt(u);
    }
    r(l), e.__value = l, ie !== null && n.add(ie);
  }), Wi(() => {
    var s = t();
    if (!(e === document.activeElement && n.has(
      /** @type {Batch} */
      Ee
    ))) {
      if (Ss(e, s, i), i && s === void 0) {
        var a = e.querySelector(":checked");
        a !== null && (s = Xt(a), r(s));
      }
      e.__value = s, i = !1;
    }
  });
}
function Xt(e) {
  return "__value" in e ? e.__value : e.value;
}
function _o(e) {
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
const ho = /* @__PURE__ */ Symbol("is custom element"), po = /* @__PURE__ */ Symbol("is html"), Eo = va ? "link" : "LINK";
function vr(e, t, r, n) {
  var i = go(e);
  if (!(M && (i[t] = Zr(e, t), t === "src" || t === "srcset" || t === "href" && Wn(e) === Eo))) {
    var s = i[t];
    s !== (i[t] = r) && (r == null ? Jr(e, t) : typeof r != "string" && mo(e).has(t) ? e[t] = r : M && (typeof r == "number" || typeof r == "boolean") && s === String(r) || Rs(e, t, r));
  }
}
function go(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[Oi] ??= {
      [ho]: Wn(e).includes("-"),
      [po]: e.namespaceURI === ma
    }
  );
}
var Di = /* @__PURE__ */ new Map();
function mo(e) {
  var t = Zr(e, "is"), r = t || Wn(e), n = Di.get(r);
  if (n) return n;
  n = /* @__PURE__ */ new Set(), (!customElements || !(t || r.includes("-")) || customElements.get(t || r.toLowerCase())) && Di.set(r, n);
  for (var i, s = e, a = Element.prototype; a !== s; ) {
    i = xa(s);
    for (var l in i)
      i[l].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      l !== "innerHTML" && l !== "textContent" && l !== "innerText" && n.add(l);
    s = Yi(s);
  }
  return n;
}
function _n(e, t) {
  return e === t || e?.[Wt] === t;
}
function wo(e = Bn(), t, r, n) {
  var i = (
    /** @type {ComponentContext} */
    Ne.r
  ), s = (
    /** @type {Effect} */
    U
  );
  return Wi(() => {
    var a, l;
    return Zi(() => {
      a = l, l = [], ps(() => {
        _n(r(...l), e) || (t(e, ...l), a && _n(r(...a), e) && t(null, ...a));
      });
    }), () => {
      let u = s;
      for (; u !== i && u.parent !== null && u.parent.f & 33554432; )
        u = u.parent;
      const d = () => {
        l && _n(r(...l), e) && t(null, ...l);
      }, o = u.teardown;
      u.teardown = () => {
        d(), o?.();
      };
    };
  }), e;
}
function or(e, t, r, n) {
  var i = (
    /** @type {V} */
    n
  ), s = !0, a = () => (s && (s = !1, i = /** @type {V} */
  n), i), l;
  l = /** @type {V} */
  e[t], l === void 0 && n !== void 0 && (l = a());
  var u;
  u = () => {
    var c = (
      /** @type {V} */
      e[t]
    );
    return c === void 0 ? a() : (s = !0, c);
  };
  var d = /* @__PURE__ */ qr(u), o = (
    /** @type {Effect} */
    U
  );
  return (
    /** @type {() => V} */
    (function(c, h) {
      if (arguments.length > 0) {
        const E = h ? f(d) : c;
        return $(d, E), i !== void 0 && (i = E), c;
      }
      return (o.f & 16384) !== 0 ? d.v : f(d);
    })
  );
}
function bo(e) {
  return new To(e);
}
class To {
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
      var u = /* @__PURE__ */ qi(l, !1, !1);
      return r.set(a, u), u;
    };
    const i = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, l) {
          return f(r.get(l) ?? n(l, Reflect.get(a, l)));
        },
        has(a, l) {
          return l === ca ? !0 : (f(r.get(l) ?? n(l, Reflect.get(a, l))), Reflect.has(a, l));
        },
        set(a, l, u) {
          return $(r.get(l) ?? n(l, u), u), Reflect.set(a, l, u);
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
    this.#r = t.hydrate ? Ql(t.component, s) : Ds(t.component, s), (!t?.props?.$$host || t.sync === !1) && qt(), this.#e = i.$$events;
    for (const a of Object.keys(this.#r))
      a === "$set" || a === "$destroy" || a === "$on" || _r(this, a, {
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
      to(this.#r);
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
let ks;
typeof HTMLElement == "function" && (ks = class extends HTMLElement {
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
          const a = Ts("slot");
          i !== "default" && (a.name = i), m(s, a);
        };
      };
      var e = t;
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const r = {}, n = Ro(this);
      for (const i of this.$$s)
        i in n && (i === "default" && !this.$$d.children ? (this.$$d.children = t(i), r.default = !0) : r[i] = t(i));
      for (const i of this.attributes) {
        const s = this.$$g_p(i.name);
        s in this.$$d || (this.$$d[s] = Ar(s, i.value, this.$$p_d, "toProp"));
      }
      for (const i in this.$$p_d)
        !(i in this.$$d) && this[i] !== void 0 && (this.$$d[i] = this[i], delete this[i]);
      this.$$c = bo({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: r,
          $$host: this
        }
      }), this.$$me = ul(() => {
        Zi(() => {
          this.$$r = !0;
          for (const i of Fr(this.$$c)) {
            if (!this.$$p_d[i]?.reflect) continue;
            this.$$d[i] = this.$$c[i];
            const s = Ar(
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
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = Ar(e, r, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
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
    return Fr(this.$$p_d).find(
      (t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e
    ) || e;
  }
});
function Ar(e, t, r, n) {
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
function Ro(e) {
  const t = {};
  return e.childNodes.forEach((r) => {
    t[
      /** @type {Element} node */
      r.slot || "default"
    ] = !0;
  }), t;
}
function Os(e, t, r, n, i, s) {
  let a = class extends ks {
    constructor() {
      super(e, r, i), this.$$p_d = t;
    }
    static get observedAttributes() {
      return Fr(t).map(
        (l) => (t[l].attribute || l).toLowerCase()
      );
    }
  };
  return Fr(t).forEach((l) => {
    _r(a.prototype, l, {
      get() {
        return this.$$c && l in this.$$c ? this.$$c[l] : this.$$d[l];
      },
      set(u) {
        u = Ar(l, u, t), this.$$d[l] = u;
        var d = this.$$c;
        if (d) {
          var o = mt(d, l)?.get;
          o ? d[l] = u : d.$set({ [l]: u });
        }
      }
    });
  }), n.forEach((l) => {
    _r(a.prototype, l, {
      get() {
        return this.$$c?.[l];
      }
    });
  }), s && (a = s(a)), e.element = /** @type {any} */
  a, a;
}
class Pt extends Error {
  status;
  retryAfterMs;
  constructor(t, r, n) {
    super(r), this.status = t, this.retryAfterMs = n;
  }
}
const xo = "nexos-unauthorized";
function yo(e, t = Date.now()) {
  if (!e) return;
  const r = e.trim();
  if (/^\d+$/.test(r)) return Number(r) * 1e3;
  const n = Date.parse(r);
  return Number.isNaN(n) ? void 0 : Math.max(0, n - t);
}
function Co(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) + (/[.!?]$/.test(e) ? "" : ".") : "";
}
const No = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;
async function lt(e, t, r) {
  if (!No.test(e) || !t.startsWith("/"))
    throw new Pt(0, "Die Adresse der Schnittstelle ist ungültig.");
  let n;
  try {
    n = await fetch(e + t, { method: "GET", credentials: "same-origin", signal: r });
  } catch (s) {
    throw r?.aborted ? s : new Pt(0, "Keine Verbindung zum Server.");
  }
  let i = null;
  try {
    i = await n.json();
  } catch {
  }
  if (!n.ok) {
    const s = n.status === 401 ? "Die Sitzung ist abgelaufen. Bitte neu anmelden." : n.status === 429 ? "Zu viele Anfragen. Die Werte werden gleich erneut geladen." : typeof i?.error == "string" && i.error ? i.error : `Fehler ${n.status}`, a = n.status === 429 ? yo(n.headers.get("Retry-After")) : void 0;
    throw new Pt(n.status, Co(s), a);
  }
  return i;
}
const $s = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
function It(e) {
  if (e == null || !Number.isFinite(e) || e < 0) return "–";
  const t = ["B", "KiB", "MiB", "GiB", "TiB"];
  let r = e, n = 0;
  for (; r >= 1024 && n < t.length - 1; )
    r /= 1024, n++;
  return `${n === 0 ? String(Math.round(r)) : $s.format(r)} ${t[n]}`;
}
function hn(e) {
  return e == null || !Number.isFinite(e) ? "–" : `${$s.format(e)} %`;
}
function kn(e) {
  if (!e) return "–";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
}
function Is(e) {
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
function Ls(e) {
  return e.publicPort ? `${e.ip ? e.ip + ":" : ""}${e.publicPort} → ${e.privatePort}/${e.type}` : `${e.privatePort}/${e.type}`;
}
const Do = "***";
function Ao(e) {
  const t = e.indexOf("="), r = t < 0 ? e : e.slice(0, t), n = t < 0 ? "" : e.slice(t + 1);
  return { name: r, value: n, secret: n === Do };
}
function Ai(e) {
  return e == null || !Number.isFinite(e) ? 0 : Math.max(0, Math.min(100, e));
}
const Fo = () => ({
  setTimeout: (e, t) => globalThis.setTimeout(e, t),
  clearTimeout: (e) => globalThis.clearTimeout(e),
  isHidden: () => document.hidden,
  onVisibility: (e) => (document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e))
});
function So(e) {
  const t = e?.status;
  return typeof t == "number" ? t : 0;
}
function ko(e) {
  const t = e?.retryAfterMs;
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? t : void 0;
}
function Oo(e) {
  const t = e.deps;
  let r = !1, n = !1, i, s = null;
  const a = () => {
    i !== void 0 && t.clearTimeout(i), i = void 0;
  }, l = (h) => {
    a(), !(r || t.isHidden()) && (i = t.setTimeout(() => {
      i = void 0, d();
    }, h));
  }, u = (h) => {
    r = !0, a(), c(), e.onstop(h);
  }, d = async () => {
    if (r || n || t.isHidden()) return;
    n = !0, s = new AbortController();
    const h = s, E = t.setTimeout(() => h.abort(), e.timeoutMs);
    let x = e.intervalMs;
    try {
      await e.request(h.signal);
    } catch (D) {
      if (r) return;
      const v = So(D);
      if (v === 401 || v === 403) {
        e.onerror(D), u(v);
        return;
      }
      v === 429 && (x = ko(D) ?? e.intervalMs), e.onerror(D);
    } finally {
      t.clearTimeout(E), n = !1, s === h && (s = null);
    }
    l(x);
  }, o = () => {
    r || (t.isHidden() ? a() : !n && i === void 0 && d());
  }, c = t.onVisibility(o);
  return d(), () => {
    r = !0, a(), s?.abort(), c();
  };
}
var pn = /* @__PURE__ */ y('<p class="muted" role="status">Lädt …</p>'), Fi = /* @__PURE__ */ y('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), $o = /* @__PURE__ */ y('<span class="badge warn">Ja, voller Zugriff auf den Server</span>'), Io = /* @__PURE__ */ y('<div class="meters"><div><div class="row"><span>Prozessor</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div> <div><div class="row"><span>Arbeitsspeicher</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div></div> <dl class="kv"><dt>Netzwerk empfangen</dt><dd> </dd> <dt>Netzwerk gesendet</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl> <p class="muted small">Wird alle 5 Sekunden aktualisiert.</p>', 1), Lo = /* @__PURE__ */ y('<p class="alert" role="alert"> </p>'), Mo = /* @__PURE__ */ y('<section class="panel"><h3>Auslastung</h3> <!></section>'), Yo = /* @__PURE__ */ y('<p class="muted">Keine Ports veröffentlicht.</p>'), Bo = /* @__PURE__ */ y('<li class="mono"> </li>'), Si = /* @__PURE__ */ y('<ul class="list"></ul>'), Po = /* @__PURE__ */ y('<p class="muted">Mit keinem Netzwerk verbunden.</p>'), Vo = /* @__PURE__ */ y('<span class="mono muted"> </span>'), zo = /* @__PURE__ */ y("<li> <!></li>"), Ho = /* @__PURE__ */ y('<p class="muted">Keine Einhängungen.</p>'), Uo = /* @__PURE__ */ y('<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td></tr>'), Go = /* @__PURE__ */ y('<div class="table-wrap"><table><thead><tr><th>Art</th><th>Quelle</th><th>Ziel im Container</th><th>Zugriff</th></tr></thead><tbody></tbody></table></div>'), qo = /* @__PURE__ */ y('<p class="muted">Keine Umgebungsvariablen gesetzt.</p>'), Ko = /* @__PURE__ */ y('<span class="badge muted">verborgen</span>'), jo = /* @__PURE__ */ y('<dt class="mono"> </dt> <dd class="mono"> <!></dd>', 1), Wo = /* @__PURE__ */ y('<dl class="kv"></dl> <p class="muted small">Werte, die der Server als geheim erkennt, werden durch *** ersetzt.</p>', 1), Zo = /* @__PURE__ */ y('<section class="panel"><h2 class="detail-title"> <span> </span></h2> <dl class="kv"><dt>Image</dt><dd> </dd> <dt>Kennung</dt><dd class="mono"> </dd> <dt>Erstellt</dt><dd> </dd> <dt>Neustart-Richtlinie</dt><dd> </dd> <dt>Netzwerkmodus</dt><dd> </dd> <dt>Privilegiert</dt><dd><!></dd></dl></section> <!> <section class="panel"><h3>Ports</h3> <!></section> <section class="panel"><h3>Netzwerke</h3> <!></section> <section class="panel"><h3>Einhängungen</h3> <!></section> <section class="panel"><h3>Grenzen</h3> <dl class="kv"><dt>Arbeitsspeicher</dt><dd> </dd> <dt>Prozessorkerne</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl></section> <section class="panel"><h3>Umgebungsvariablen</h3> <!></section>', 1), Jo = /* @__PURE__ */ y('<p class="muted small">Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>'), Xo = /* @__PURE__ */ y('<p class="muted">Das Protokoll ist leer.</p>'), Qo = /* @__PURE__ */ y('<pre class="log" tabindex="0" aria-label="Protokoll des Containers"> </pre>'), eu = /* @__PURE__ */ y("<!> <!>", 1), tu = /* @__PURE__ */ y('<div class="bar start"><button class="btn" type="button">← Zurück zur Liste</button> <button class="btn" type="button">Aktualisieren</button></div> <!> <!> <section class="panel"><div class="row"><h3>Protokoll</h3> <label class="tail">Letzte Zeilen <select><option>100</option><option>200</option><option>500</option><option>1000</option></select></label></div> <!></section>', 1);
function Ms(e, t) {
  Mn(t, !0);
  let r = or(t, "apiBase"), n = or(t, "id"), i = or(t, "onback"), s = or(t, "onunauthorized", 7, () => {
  }), a = /* @__PURE__ */ H(null), l = /* @__PURE__ */ H("loading"), u = /* @__PURE__ */ H(""), d = /* @__PURE__ */ H(0), o = /* @__PURE__ */ H(null), c = /* @__PURE__ */ H(""), h = /* @__PURE__ */ H(200), E = /* @__PURE__ */ H(null), x = /* @__PURE__ */ H("loading"), D = /* @__PURE__ */ H(""), v = /* @__PURE__ */ H(0), O = /* @__PURE__ */ H(void 0);
  Kt(() => {
    f(O)?.focus();
  });
  const R = (g, S) => (g instanceof Pt && g.status === 401 && s()(), g instanceof Pt ? g.message : S);
  Kt(() => {
    const g = r(), S = n();
    f(d);
    const N = new AbortController();
    return $(l, "loading"), $(u, ""), lt(g, `/containers/${encodeURIComponent(S)}`, N.signal).then((C) => {
      $(a, C, !0), $(l, "ready");
    }).catch((C) => {
      N.signal.aborted || ($(u, R(C, "Der Container konnte nicht geladen werden."), !0), $(l, "error"));
    }), () => N.abort();
  }), Kt(() => {
    const g = r(), S = n();
    if (!(f(a)?.state === "running")) {
      $(o, null), $(c, "");
      return;
    }
    return Oo({
      intervalMs: 5e3,
      timeoutMs: 4e3,
      deps: Fo(),
      request: async (C) => {
        $(o, await lt(g, `/containers/${encodeURIComponent(S)}/stats`, C), !0), $(c, "");
      },
      onerror: (C) => {
        $(c, R(C, "Die Auslastung konnte nicht geladen werden."), !0);
      },
      onstop: () => {
      }
    });
  }), Kt(() => {
    const g = r(), S = n(), N = f(h);
    f(v);
    const C = new AbortController();
    return $(x, "loading"), $(D, ""), lt(g, `/containers/${encodeURIComponent(S)}/logs?tail=${N}`, C.signal).then((Z) => {
      $(E, Z, !0), $(x, "ready");
    }).catch((Z) => {
      C.signal.aborted || ($(D, R(Z, "Das Protokoll konnte nicht geladen werden."), !0), $(x, "error"));
    }), () => C.abort();
  });
  const A = /* @__PURE__ */ Dr(() => f(a) ? Is(f(a).state) : null), F = /* @__PURE__ */ Dr(() => (f(a)?.env ?? []).map(Ao)), ge = (g, S) => !g || g <= 0 ? "unbegrenzt" : S(g);
  var We = {
    get apiBase() {
      return r();
    },
    set apiBase(g) {
      r(g), qt();
    },
    get id() {
      return n();
    },
    set id(g) {
      n(g), qt();
    },
    get onback() {
      return i();
    },
    set onback(g) {
      i(g), qt();
    },
    get onunauthorized() {
      return s();
    },
    set onunauthorized(g = () => {
    }) {
      s(g), qt();
    }
  }, fe = tu(), W = qe(fe), De = w(W);
  wo(De, (g) => $(O, g), () => f(O));
  var I = _(De, 2);
  p(W);
  var q = _(W, 2);
  {
    var X = (g) => {
      var S = pn();
      m(g, S);
    }, K = (g) => {
      var S = Fi(), N = w(S), C = T(N, !0), Z = _(N, 2);
      p(S), te(() => b(C, f(u))), ot("click", Z, () => Gt(d)), m(g, S);
    };
    ne(q, (g) => {
      f(l) === "loading" && !f(a) ? g(X) : f(l) === "error" && g(K, 1);
    });
  }
  var Ae = _(q, 2);
  {
    var me = (g) => {
      var S = Zo(), N = qe(S), C = w(N), Z = w(C), de = _(Z), J = T(de, !0);
      p(C);
      var V = _(C, 2), z = _(w(V)), ee = T(z, !0), ce = _(z, 3), Ze = T(ce, !0), Le = _(ce, 3), Me = T(Le, !0), Ue = _(Le, 3), Fe = T(Ue, !0), Ye = _(Ue, 3), ve = T(Ye, !0), ue = _(Ye, 3), _e = w(ue);
      {
        var Se = (k) => {
          var P = $o();
          m(k, P);
        }, St = (k) => {
          var P = Dn("Nein");
          m(k, P);
        };
        ne(_e, (k) => {
          f(a).privileged ? k(Se) : k(St, -1);
        });
      }
      p(ue), p(V), p(N);
      var ht = _(N, 2);
      {
        var re = (k) => {
          var P = Mo(), ke = _(w(P), 2);
          {
            var Te = (oe) => {
              var xe = Io(), ye = qe(xe), Be = w(ye), st = w(Be), Ht = _(w(st)), kt = T(Ht, !0);
              p(st);
              var Ot = _(st, 2), tn = w(Ot);
              let ti;
              p(Ot), p(Be);
              var ri = _(Be, 2), rn = w(ri), Zs = _(w(rn)), Js = T(Zs);
              p(rn);
              var nn = _(rn, 2), Xs = w(nn);
              let ni;
              p(nn), p(ri), p(ye);
              var ii = _(ye, 2), si = _(w(ii)), Qs = T(si, !0), ai = _(si, 3), ea = T(ai, !0), ta = _(ai, 3), ra = T(ta, !0);
              p(ii), Et(2), te(
                (na, ia, sa, aa, la, oa, ua, fa, da) => {
                  b(kt, na), vr(Ot, "aria-label", ia), ti = Ni(tn, "", ti, { width: sa }), b(Js, `${aa ?? ""}${la ?? ""}`), vr(nn, "aria-label", oa), ni = Ni(Xs, "", ni, { width: ua }), b(Qs, fa), b(ea, da), b(ra, f(o).pids);
                },
                [
                  () => hn(f(o).cpuPercent),
                  () => "Prozessor " + hn(f(o).cpuPercent),
                  () => Ai(f(o).cpuPercent) + "%",
                  () => It(f(o).memoryBytes),
                  () => f(o).memoryLimitBytes > 0 ? " von " + It(f(o).memoryLimitBytes) : "",
                  () => "Arbeitsspeicher " + hn(f(o).memoryPercent),
                  () => Ai(f(o).memoryPercent) + "%",
                  () => It(f(o).networkRxBytes),
                  () => It(f(o).networkTxBytes)
                ]
              ), m(oe, xe);
            }, Re = (oe) => {
              var xe = Lo(), ye = T(xe, !0);
              te(() => b(ye, f(c))), m(oe, xe);
            }, he = (oe) => {
              var xe = pn();
              m(oe, xe);
            };
            ne(ke, (oe) => {
              f(o) ? oe(Te) : f(c) ? oe(Re, 1) : oe(he, -1);
            });
          }
          p(P), m(k, P);
        };
        ne(ht, (k) => {
          f(a).state === "running" && k(re);
        });
      }
      var le = _(ht, 2), pt = _(w(le), 2);
      {
        var rr = (k) => {
          var P = Yo();
          m(k, P);
        }, nr = (k) => {
          var P = Si();
          Oe(P, 21, () => f(a).ports ?? [], bt, (ke, Te) => {
            var Re = Bo(), he = T(Re, !0);
            te((oe) => b(he, oe), [() => Ls(f(Te))]), m(ke, Re);
          }), p(P), m(k, P);
        };
        ne(pt, (k) => {
          (f(a).ports ?? []).length === 0 ? k(rr) : k(nr, -1);
        });
      }
      p(le);
      var zt = _(le, 2), Xr = _(w(zt), 2);
      {
        var Ys = (k) => {
          var P = Po();
          m(k, P);
        }, Bs = (k) => {
          var P = Si();
          Oe(P, 21, () => f(a).networks ?? [], bt, (ke, Te) => {
            var Re = zo(), he = w(Re, !0), oe = _(he);
            {
              var xe = (ye) => {
                var Be = Vo(), st = T(Be);
                te(() => b(st, `(${f(Te).ip ?? ""})`)), m(ye, Be);
              };
              ne(oe, (ye) => {
                f(Te).ip && ye(xe);
              });
            }
            p(Re), te(() => b(he, f(Te).name)), m(ke, Re);
          }), p(P), m(k, P);
        };
        ne(Xr, (k) => {
          (f(a).networks ?? []).length === 0 ? k(Ys) : k(Bs, -1);
        });
      }
      p(zt);
      var Qr = _(zt, 2), Ps = _(w(Qr), 2);
      {
        var Vs = (k) => {
          var P = Ho();
          m(k, P);
        }, zs = (k) => {
          var P = Go(), ke = w(P), Te = _(w(ke));
          Oe(Te, 21, () => f(a).mounts ?? [], bt, (Re, he) => {
            var oe = Uo(), xe = w(oe), ye = T(xe, !0), Be = _(xe), st = T(Be, !0), Ht = _(Be), kt = T(Ht, !0), Ot = _(Ht), tn = T(Ot, !0);
            p(oe), te(() => {
              b(ye, f(he).type), b(st, f(he).name || f(he).source), b(kt, f(he).destination), b(tn, f(he).rw ? "Lesen und Schreiben" : "Nur lesen");
            }), m(Re, oe);
          }), p(Te), p(ke), p(P), m(k, P);
        };
        ne(Ps, (k) => {
          (f(a).mounts ?? []).length === 0 ? k(Vs) : k(zs, -1);
        });
      }
      p(Qr);
      var en = _(Qr, 2), Jn = _(w(en), 2), Xn = _(w(Jn)), Hs = T(Xn, !0), Qn = _(Xn, 3), Us = T(Qn, !0), Gs = _(Qn, 3), qs = T(Gs, !0);
      p(Jn), p(en);
      var ei = _(en, 2), Ks = _(w(ei), 2);
      {
        var js = (k) => {
          var P = qo();
          m(k, P);
        }, Ws = (k) => {
          var P = Wo(), ke = qe(P);
          Oe(ke, 21, () => f(F), bt, (Te, Re) => {
            var he = jo(), oe = qe(he), xe = T(oe, !0), ye = _(oe, 2), Be = w(ye, !0), st = _(Be);
            {
              var Ht = (kt) => {
                var Ot = Ko();
                m(kt, Ot);
              };
              ne(st, (kt) => {
                f(Re).secret && kt(Ht);
              });
            }
            p(ye), te(() => {
              b(xe, f(Re).name), b(Be, f(Re).value);
            }), m(Te, he);
          }), p(ke), Et(2), m(k, P);
        };
        ne(Ks, (k) => {
          f(F).length === 0 ? k(js) : k(Ws, -1);
        });
      }
      p(ei), te(
        (k, P, ke, Te) => {
          b(Z, `${f(a).name ?? ""} `), Sn(de, 1, `badge ${f(A).tone ?? ""}`), b(J, f(A).label), b(ee, f(a).image), b(Ze, f(a).id), b(Me, k), b(Fe, f(a).restartPolicy || "keine"), b(ve, f(a).networkMode || "–"), b(Hs, P), b(Us, ke), b(qs, Te);
        },
        [
          () => kn(f(a).created),
          () => ge(f(a).limits?.memoryBytes, It),
          () => ge(f(a).limits?.cpus, (k) => String(k).replace(".", ",")),
          () => ge(f(a).limits?.pidsLimit, String)
        ]
      ), m(g, S);
    };
    ne(Ae, (g) => {
      f(a) && f(A) && g(me);
    });
  }
  var we = _(Ae, 2), ct = w(we), At = _(w(ct), 2), He = _(w(At)), be = w(He);
  be.value = be.__value = 100;
  var vt = _(be);
  vt.value = vt.__value = 200;
  var it = _(vt);
  it.value = it.__value = 500;
  var _t = _(it);
  _t.value = _t.__value = 1e3, p(He), co(He), p(At), p(ct);
  var Ft = _(ct, 2);
  {
    var G = (g) => {
      var S = pn();
      m(g, S);
    }, L = (g) => {
      var S = Fi(), N = w(S), C = T(N, !0), Z = _(N, 2);
      p(S), te(() => b(C, f(D))), ot("click", Z, () => Gt(v)), m(g, S);
    }, Q = (g) => {
      var S = eu(), N = qe(S);
      {
        var C = (z) => {
          var ee = Jo();
          m(z, ee);
        };
        ne(N, (z) => {
          f(E).truncated && z(C);
        });
      }
      var Z = _(N, 2);
      {
        var de = (z) => {
          var ee = Xo();
          m(z, ee);
        }, J = /* @__PURE__ */ Dr(() => f(E).text.trim() === ""), V = (z) => {
          var ee = Qo(), ce = T(ee, !0);
          te(() => b(ce, f(E).text)), m(z, ee);
        };
        ne(Z, (z) => {
          f(J) ? z(de) : z(V, -1);
        });
      }
      m(g, S);
    };
    ne(Ft, (g) => {
      f(x) === "loading" && !f(E) ? g(G) : f(x) === "error" ? g(L, 1) : f(E) && g(Q, 2);
    });
  }
  return p(we), ot("click", De, function(...g) {
    i()?.apply(this, g);
  }), ot("click", I, () => {
    Gt(d), Gt(v);
  }), vo(He, () => f(h), (g) => $(h, g)), m(e, fe), Yn(We);
}
Ns(["click"]);
Os(Ms, { apiBase: {}, id: {}, onback: {}, onunauthorized: {} }, [], [], { mode: "open" });
var ru = /* @__PURE__ */ y('<p class="muted">Keine Container vorhanden.</p>'), En = /* @__PURE__ */ y("<div> </div>"), nu = /* @__PURE__ */ y('<tr><td><button class="link" type="button"> </button></td><td class="mono"> </td><td><span> </span></td><td> </td><td class="mono"></td></tr>'), iu = /* @__PURE__ */ y('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Image</th><th>Zustand</th><th>Status</th><th>Ports</th></tr></thead><tbody></tbody></table></div>'), su = /* @__PURE__ */ y('<button type="button"> </button>'), au = /* @__PURE__ */ y('<p class="muted" role="status">Lädt …</p>'), lu = /* @__PURE__ */ y('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), ou = /* @__PURE__ */ y('<section class="cards" aria-label="Zusammenfassung"><div class="card"><span class="num"> </span><span>laufen</span></div> <div class="card"><span class="num"> </span><span>pausiert</span></div> <div class="card"><span class="num"> </span><span>beendet</span></div> <div class="card"><span class="num"> </span><span>Images</span></div></section> <section class="panel"><h2>Docker auf diesem Server</h2> <dl class="kv"><dt>Name</dt><dd> </dd> <dt>Version</dt><dd> </dd> <dt>Speichertreiber</dt><dd> </dd> <dt>Datenverzeichnis</dt><dd class="mono"> </dd> <dt>Container gesamt</dt><dd> </dd></dl></section> <section class="panel"><h2>Container</h2> <p class="muted"> </p> <button class="btn" type="button">Alle Container anzeigen</button></section>', 1), Cr = /* @__PURE__ */ y('<section class="panel"><!></section>'), uu = /* @__PURE__ */ y('<p class="muted">Keine Images vorhanden.</p>'), fu = /* @__PURE__ */ y('<span class="muted">ohne Bezeichnung</span>'), du = /* @__PURE__ */ y('<span class="badge ok">In Benutzung</span>'), cu = /* @__PURE__ */ y('<span class="badge muted">Ungenutzt</span>'), vu = /* @__PURE__ */ y('<tr><td><!><div class="mono muted"> </div></td><td> </td><td> </td><td><!></td></tr>'), _u = /* @__PURE__ */ y('<div class="table-wrap"><table><thead><tr><th>Bezeichnung</th><th>Größe</th><th>Erstellt</th><th>Verwendung</th></tr></thead><tbody></tbody></table></div>'), hu = /* @__PURE__ */ y('<p class="muted">Keine Netzwerke vorhanden.</p>'), pu = /* @__PURE__ */ y('<span class="muted"> </span>'), Eu = /* @__PURE__ */ y("<div> <!></div>"), gu = /* @__PURE__ */ y('<span class="muted">keine</span>'), mu = /* @__PURE__ */ y('<tr><td> <div class="mono muted"> </div></td><td> </td><td class="mono"></td><td></td></tr>'), wu = /* @__PURE__ */ y('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Adressbereich</th><th>Container</th></tr></thead><tbody></tbody></table></div>'), bu = /* @__PURE__ */ y('<p class="muted">Keine Volumes vorhanden.</p>'), Tu = /* @__PURE__ */ y('<tr><td class="mono"> </td><td> </td><td class="mono"> </td><td> </td><td> </td></tr>'), Ru = /* @__PURE__ */ y('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Pfad auf dem Server</th><th>Größe</th><th>Erstellt</th></tr></thead><tbody></tbody></table></div>'), xu = /* @__PURE__ */ y('<div class="bar"><div class="tabs" role="group" aria-label="Bereiche von Docker"></div> <button class="btn" type="button"> </button></div> <div class="content"><!></div>', 1);
function yu(e, t) {
  Mn(t, !0);
  const r = (I) => {
    var q = cn(), X = qe(q);
    {
      var K = (me) => {
        var we = ru();
        m(me, we);
      }, Ae = (me) => {
        var we = iu(), ct = w(we), At = _(w(ct));
        Oe(At, 21, () => f(E), (He) => He.idFull || He.id, (He, be) => {
          const vt = /* @__PURE__ */ Dr(() => Is(f(be).state));
          var it = nu(), _t = w(it), Ft = w(_t), G = T(Ft, !0);
          p(_t);
          var L = _(_t), Q = T(L, !0), g = _(L), S = w(g), N = T(S, !0);
          p(g);
          var C = _(g), Z = T(C, !0), de = _(C);
          Oe(
            de,
            21,
            () => f(be).ports ?? [],
            bt,
            (J, V) => {
              var z = En(), ee = T(z, !0);
              te((ce) => b(ee, ce), [() => Ls(f(V))]), m(J, z);
            },
            (J) => {
              Et();
              var V = Dn("–");
              m(J, V);
            }
          ), p(de), p(it), te(() => {
            vr(Ft, "data-id", f(be).idFull || f(be).id), b(G, f(be).name), b(Q, f(be).image), Sn(S, 1, `badge ${f(vt).tone ?? ""}`), b(N, f(vt).label), b(Z, f(be).status);
          }), ot("click", Ft, () => A(f(be))), m(He, it);
        }), p(At), p(ct), p(we), m(me, we);
      };
      ne(X, (me) => {
        f(E).length === 0 ? me(K) : me(Ae, -1);
      });
    }
    m(I, q);
  };
  let n = or(t, "apiBase", 7, "/api/v1/plugins/docker");
  const i = [
    { id: "overview", label: "Übersicht" },
    { id: "containers", label: "Container" },
    { id: "images", label: "Images" },
    { id: "networks", label: "Netzwerke" },
    { id: "volumes", label: "Volumes" }
  ];
  let s = /* @__PURE__ */ H("overview"), a = /* @__PURE__ */ H(null), l = /* @__PURE__ */ H("loading"), u = /* @__PURE__ */ H(""), d = /* @__PURE__ */ H(0), o = /* @__PURE__ */ H(!1);
  const c = /* @__PURE__ */ new Set();
  let h = /* @__PURE__ */ H(null), E = /* @__PURE__ */ H(Je([])), x = /* @__PURE__ */ H(Je([])), D = /* @__PURE__ */ H(Je([])), v = /* @__PURE__ */ H(Je([]));
  Kt(() => {
    const I = f(s), q = n();
    f(d);
    const X = new AbortController();
    return c.has(I) ? $(o, !0) : $(l, "loading"), $(u, ""), (async () => {
      try {
        if (I === "overview") {
          const [K, Ae] = await Promise.all([
            lt(q, "/info", X.signal),
            lt(q, "/containers", X.signal)
          ]);
          $(h, K, !0), $(E, Ae ?? [], !0);
        } else I === "containers" ? $(E, await lt(q, "/containers", X.signal) ?? [], !0) : I === "images" ? $(x, await lt(q, "/images", X.signal) ?? [], !0) : I === "networks" ? $(D, await lt(q, "/networks", X.signal) ?? [], !0) : $(v, await lt(q, "/volumes", X.signal) ?? [], !0);
        c.add(I), $(l, "ready"), $(o, !1);
      } catch (K) {
        if (X.signal.aborted) return;
        $(o, !1), K instanceof Pt && K.status === 401 && O(), $(u, K instanceof Pt ? K.message : "Die Daten konnten nicht geladen werden.", !0), $(l, "error");
      }
    })(), () => X.abort();
  });
  function O() {
    t.$$host.dispatchEvent(new CustomEvent(xo, { bubbles: !0, composed: !0 }));
  }
  let R = /* @__PURE__ */ H(null);
  function A(I) {
    $(a, I.idFull || I.id, !0), $(R, f(a), !0);
  }
  function F() {
    $(a, null);
  }
  Kt(() => {
    if (f(a) !== null || f(R) === null || f(l) !== "ready") return;
    const I = f(R), q = t.$$host.shadowRoot, X = Array.from(q?.querySelectorAll("button[data-id]") ?? []).find((K) => K.dataset.id === I);
    X && (X.focus(), $(R, null));
  });
  var ge = {
    get apiBase() {
      return n();
    },
    set apiBase(I = "/api/v1/plugins/docker") {
      n(I), qt();
    }
  }, We = cn(), fe = qe(We);
  {
    var W = (I) => {
      Ms(I, {
        get apiBase() {
          return n();
        },
        get id() {
          return f(a);
        },
        onback: F,
        onunauthorized: O
      });
    }, De = (I) => {
      var q = xu(), X = qe(q), K = w(X);
      Oe(K, 21, () => i, (G) => G.id, (G, L) => {
        var Q = su();
        let g;
        var S = T(Q, !0);
        te(() => {
          g = Sn(Q, 1, "tab", null, g, { active: f(s) === f(L).id }), vr(Q, "aria-pressed", f(s) === f(L).id), b(S, f(L).label);
        }), ot("click", Q, () => $(s, f(L).id, !0)), m(G, Q);
      }), p(K);
      var Ae = _(K, 2), me = T(Ae, !0);
      p(X);
      var we = _(X, 2), ct = w(we);
      {
        var At = (G) => {
          var L = au();
          m(G, L);
        }, He = (G) => {
          var L = lu(), Q = w(L), g = T(Q, !0), S = _(Q, 2);
          p(L), te(() => b(g, f(u))), ot("click", S, () => Gt(d)), m(G, L);
        }, be = (G) => {
          var L = ou(), Q = qe(L), g = w(Q), S = w(g), N = T(S, !0);
          Et(), p(g);
          var C = _(g, 2), Z = w(C), de = T(Z, !0);
          Et(), p(C);
          var J = _(C, 2), V = w(J), z = T(V, !0);
          Et(), p(J);
          var ee = _(J, 2), ce = w(ee), Ze = T(ce, !0);
          Et(), p(ee), p(Q);
          var Le = _(Q, 2), Me = _(w(Le), 2), Ue = _(w(Me)), Fe = T(Ue, !0), Ye = _(Ue, 3), ve = T(Ye, !0), ue = _(Ye, 3), _e = T(ue, !0), Se = _(ue, 3), St = T(Se, !0), ht = _(Se, 3), re = T(ht, !0);
          p(Me), p(Le);
          var le = _(Le, 2), pt = _(w(le), 2), rr = T(pt), nr = _(pt, 2);
          p(le), te(() => {
            b(N, f(h).containers.running), b(de, f(h).containers.paused), b(z, f(h).containers.stopped), b(Ze, f(h).images), b(Fe, f(h).name), b(ve, f(h).version), b(_e, f(h).storageDriver), b(St, f(h).rootDir), b(re, f(h).containers.total), b(rr, `${f(h).containers.total ?? ""} Container, davon ${f(h).containers.running ?? ""} laufend.`);
          }), ot("click", nr, () => $(s, "containers")), m(G, L);
        }, vt = (G) => {
          var L = Cr(), Q = w(L);
          r(Q), p(L), m(G, L);
        }, it = (G) => {
          var L = Cr(), Q = w(L);
          {
            var g = (N) => {
              var C = uu();
              m(N, C);
            }, S = (N) => {
              var C = _u(), Z = w(C), de = _(w(Z));
              Oe(de, 21, () => f(x), (J) => J.idFull || J.id, (J, V) => {
                var z = vu(), ee = w(z), ce = w(ee);
                {
                  var Ze = (re) => {
                    var le = cn(), pt = qe(le);
                    Oe(pt, 17, () => f(V).tags ?? [], bt, (rr, nr) => {
                      var zt = En(), Xr = T(zt, !0);
                      te(() => b(Xr, f(nr))), m(rr, zt);
                    }), m(re, le);
                  }, Le = (re) => {
                    var le = fu();
                    m(re, le);
                  };
                  ne(ce, (re) => {
                    (f(V).tags ?? []).length > 0 ? re(Ze) : re(Le, -1);
                  });
                }
                var Me = _(ce), Ue = T(Me, !0);
                p(ee);
                var Fe = _(ee), Ye = T(Fe, !0), ve = _(Fe), ue = T(ve, !0), _e = _(ve), Se = w(_e);
                {
                  var St = (re) => {
                    var le = du();
                    m(re, le);
                  }, ht = (re) => {
                    var le = cu();
                    m(re, le);
                  };
                  ne(Se, (re) => {
                    f(V).inUse ? re(St) : re(ht, -1);
                  });
                }
                p(_e), p(z), te(
                  (re, le) => {
                    b(Ue, f(V).id), b(Ye, re), b(ue, le);
                  },
                  [
                    () => It(f(V).sizeBytes),
                    () => kn(f(V).created)
                  ]
                ), m(J, z);
              }), p(de), p(Z), p(C), m(N, C);
            };
            ne(Q, (N) => {
              f(x).length === 0 ? N(g) : N(S, -1);
            });
          }
          p(L), m(G, L);
        }, _t = (G) => {
          var L = Cr(), Q = w(L);
          {
            var g = (N) => {
              var C = hu();
              m(N, C);
            }, S = (N) => {
              var C = wu(), Z = w(C), de = _(w(Z));
              Oe(de, 21, () => f(D), (J) => J.idFull || J.id, (J, V) => {
                var z = mu(), ee = w(z), ce = w(ee, !0), Ze = _(ce), Le = T(Ze, !0);
                p(ee);
                var Me = _(ee), Ue = T(Me, !0), Fe = _(Me);
                Oe(
                  Fe,
                  21,
                  () => f(V).subnets ?? [],
                  bt,
                  (ve, ue) => {
                    var _e = Eu(), Se = w(_e, !0), St = _(Se);
                    {
                      var ht = (re) => {
                        var le = pu(), pt = T(le);
                        te(() => b(pt, `(Gateway ${f(ue).gateway ?? ""})`)), m(re, le);
                      };
                      ne(St, (re) => {
                        f(ue).gateway && re(ht);
                      });
                    }
                    p(_e), te(() => b(Se, f(ue).subnet)), m(ve, _e);
                  },
                  (ve) => {
                    Et();
                    var ue = Dn("–");
                    m(ve, ue);
                  }
                ), p(Fe);
                var Ye = _(Fe);
                Oe(
                  Ye,
                  21,
                  () => f(V).containers ?? [],
                  bt,
                  (ve, ue) => {
                    var _e = En(), Se = T(_e, !0);
                    te(() => b(Se, f(ue).name)), m(ve, _e);
                  },
                  (ve) => {
                    var ue = gu();
                    m(ve, ue);
                  }
                ), p(Ye), p(z), te(() => {
                  b(ce, f(V).name), b(Le, f(V).id), b(Ue, f(V).driver);
                }), m(J, z);
              }), p(de), p(Z), p(C), m(N, C);
            };
            ne(Q, (N) => {
              f(D).length === 0 ? N(g) : N(S, -1);
            });
          }
          p(L), m(G, L);
        }, Ft = (G) => {
          var L = Cr(), Q = w(L);
          {
            var g = (N) => {
              var C = bu();
              m(N, C);
            }, S = (N) => {
              var C = Ru(), Z = w(C), de = _(w(Z));
              Oe(de, 21, () => f(v), (J) => J.name, (J, V) => {
                var z = Tu(), ee = w(z), ce = T(ee, !0), Ze = _(ee), Le = T(Ze, !0), Me = _(Ze), Ue = T(Me, !0), Fe = _(Me), Ye = T(Fe, !0), ve = _(Fe), ue = T(ve, !0);
                p(z), te(
                  (_e, Se) => {
                    b(ce, f(V).name), b(Le, f(V).driver), b(Ue, f(V).mountpoint), b(Ye, _e), b(ue, Se);
                  },
                  [
                    () => f(V).sizeBytes == null ? "nicht ermittelt" : It(f(V).sizeBytes),
                    () => kn(f(V).created)
                  ]
                ), m(J, z);
              }), p(de), p(Z), p(C), m(N, C);
            };
            ne(Q, (N) => {
              f(v).length === 0 ? N(g) : N(S, -1);
            });
          }
          p(L), m(G, L);
        };
        ne(ct, (G) => {
          f(l) === "loading" ? G(At) : f(l) === "error" ? G(He, 1) : f(s) === "overview" && f(h) ? G(be, 2) : f(s) === "containers" ? G(vt, 3) : f(s) === "images" ? G(it, 4) : f(s) === "networks" ? G(_t, 5) : f(s) === "volumes" && G(Ft, 6);
        });
      }
      p(we), te(() => {
        Ae.disabled = f(o), b(me, f(o) ? "Aktualisiert …" : "Aktualisieren"), vr(we, "aria-busy", f(o));
      }), ot("click", Ae, () => Gt(d)), m(I, q);
    };
    ne(fe, (I) => {
      f(a) ? I(W) : I(De, -1);
    });
  }
  return m(e, We), Yn(ge);
}
Ns(["click"]);
customElements.define("nexos-plugin-docker", Os(yu, { apiBase: {} }, [], [], { mode: "open" }, Ul));
