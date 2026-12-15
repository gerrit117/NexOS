const Gt = /* @__PURE__ */ Symbol("$state"), Ai = /* @__PURE__ */ Symbol("component"), ca = /* @__PURE__ */ Symbol("legacy props"), Fi = /* @__PURE__ */ Symbol("attributes"), hn = /* @__PURE__ */ Symbol("class"), pn = /* @__PURE__ */ Symbol("style"), En = /* @__PURE__ */ Symbol("text"), br = /* @__PURE__ */ Symbol("form reset");
const va = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), vr = 3, _r = 8, _a = 1, ha = 2, Si = 4, pa = 8, Ea = 16, ga = 1, ki = "[", Oi = "[!", gn = "[?", Fn = "]", Tt = {}, me = /* @__PURE__ */ Symbol("uninitialized"), ma = "http://www.w3.org/1999/xhtml", $i = !1;
function wa() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function Lr(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function ba() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Ta() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let M = !1;
function Ze(e) {
  M = e;
}
let Y;
function Le(e) {
  if (e === null)
    throw Lr(), Tt;
  return Y = e;
}
function Mr() {
  return Le(/* @__PURE__ */ et(Y));
}
function p(e) {
  if (M) {
    if (/* @__PURE__ */ et(Y) !== null)
      throw Lr(), Tt;
    Y = e;
  }
}
function vt(e = 1) {
  if (M) {
    for (var t = e, r = Y; t--; )
      r = /** @type {TemplateNode} */
      /* @__PURE__ */ et(r);
    Y = r;
  }
}
function mn(e = !0) {
  for (var t = 0, r = Y; ; ) {
    if (tt(r) === _r) {
      var n = Mt(r) ?? "";
      if (n === Fn) {
        if (t === 0) return r;
        t -= 1;
      } else (n === ki || n === Oi || // "[?" followed by the serialized error, for failed boundaries
      n.startsWith(gn) || // "[1", "[2", etc. for if blocks
      n[0] === "[" && !isNaN(Number(n.slice(1)))) && (t += 1);
    }
    var i = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ et(r)
    );
    e && Kn(r), r = i;
  }
}
function Sn(e) {
  if (!e || tt(e) !== _r)
    throw Lr(), Tt;
  return Mt(e) ?? "";
}
var Yr = Array.isArray, Ra = Array.prototype.indexOf, Jt = Array.prototype.includes, Br = Array.from, Cr = Object.keys, lr = Object.defineProperty, ht = Object.getOwnPropertyDescriptor, Ca = Object.getOwnPropertyDescriptors, xa = Object.prototype, ya = Array.prototype, Ii = Object.getPrototypeOf, ii = Object.isExtensible;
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
  var t = H;
  if (t === null)
    return e;
  if ((t.f & 32768) === 0 && (t.f & 4) === 0)
    throw e;
  Pr(e, t);
}
function Pr(e, t) {
  if (e === Tt)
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
function Li() {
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
let kn = !1, Va = !1, On = !1, De = null;
function xr(e) {
  De = e;
}
function $n(e, t = !1, r) {
  De = {
    p: De,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      H
    ),
    l: null
  };
}
function In(e) {
  var t = (
    /** @type {ComponentContext} */
    De
  ), r = t.e;
  if (r !== null) {
    t.e = null;
    for (var n of r)
      Gi(n);
  }
  return e !== void 0 && (t.x = e), t.i = !0, De = t.p, Ln(e);
}
function Ln(e = {}) {
  return lr(e, Ai, { value: !0 }), e;
}
function Mi() {
  return !0;
}
let kt = [];
function Yi() {
  var e = kt;
  kt = [], Da(e);
}
function Mn(e) {
  if (kt.length === 0 && !ir) {
    var t = kt;
    queueMicrotask(() => {
      t === kt && Yi();
    });
  }
  kt.push(e);
}
function za() {
  for (; kt.length > 0; )
    Yi();
}
function Bi(e) {
  return e === this.v;
}
function Ha(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Pi(e) {
  return !Ha(e, this.v);
}
let Vi = null;
function Ua(e, t, r, n) {
  var i = t.map(Vr);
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
function Ne(e, t) {
  e.f = e.f & qa | t;
}
function hr(e) {
  (e.f & 512) !== 0 || e.edges === null ? Ne(e, 1024) : Ne(e, 4096);
}
// @__NO_SIDE_EFFECTS__
function Vr(e) {
  var t = 2050;
  return H !== null && (H.f |= 524288), {
    ctx: De,
    deps: null,
    dv: null,
    edges: null,
    effects: null,
    equals: Bi,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      me
    ),
    wv: 0,
    parent: H,
    ac: null
  };
}
const si = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function Tr(e) {
  const t = /* @__PURE__ */ Vr(e);
  return es(t), t;
}
// @__NO_SIDE_EFFECTS__
function Ka(e) {
  const t = /* @__PURE__ */ Vr(e);
  return t.equals = Pi, t;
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
function zr(e) {
  var t = H, r = e.parent;
  if (!dt && r !== null && e.v !== me && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & 24576) !== 0)
    return wa(), hr(e), e.v;
  Rt(r);
  try {
    return ja(e), is(e);
  } finally {
    Rt(t);
  }
}
function or(e) {
  var t = (
    /** @type {Derived} */
    e
  );
  if (Un(t)) {
    var r = we?.records, n = r?.get(t);
    n !== void 0 && kr(n.deps, n.dv) ? (r.delete(t), ls(t, n)) : zr(t);
  }
}
function yr(e) {
  var t = (
    /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
    Ot
  ), r = t.get(e);
  if (r !== void 0 || Ve !== null && (e.f & 512) === 0 && (r = gl(e), r !== void 0))
    return r;
  var n = fr, i = (
    /** @type {Batch} */
    we
  ), s = (
    /** @type {Map<Value, BatchValue>} */
    j.get(e)
  ), a = s ?? e, l = s === void 0 ? (e.f & 67108864) !== 0 : s.assigned, u = (
    /** @type {DerivedRecord | undefined} */
    i.get_record(e)
  );
  return l && !Hn((u ?? e).deps, a.wv) ? r = a : u !== void 0 && kr(u.deps, u.dv) ? r = u : s === void 0 && !l && e.dv !== null && kr(e.deps, e.dv) ? r = e : (zr(e), r = /** @type {DerivedRecord | undefined} */
  i.records?.get(e) ?? e), (e.f & 512) !== 0 ? t.set(e, r) : Ve !== null && ml(e, r, n), r;
}
function Wa(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & 134217728) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = Na), Gn(t), Bn(t));
}
function zi(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && dr(t);
}
function Nr(e, t) {
  var r = {
    f: 0,
    v: e,
    reactions: null,
    equals: Bi,
    rv: 0,
    wv: 0
  };
  return r;
}
// @__NO_SIDE_EFFECTS__
function G(e, t) {
  const r = Nr(e);
  return es(r), r;
}
// @__NO_SIDE_EFFECTS__
function Hi(e, t = !1, r = !0) {
  const n = Nr(e);
  return t || (n.equals = Pi), n;
}
function nr(e) {
  P !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!Ge || (P.f & 131072) !== 0) && Mi() && (P.f & 4325394) !== 0 && (Je === null || !Je.has(e)) && Ba();
}
function L(e, t, r = !1) {
  return nr(e), _t(e, t, r);
}
function _t(e, t, r = !1) {
  let n = r ? We(t) : t;
  return Dr(e, n, ar);
}
function Za(e, t) {
  return nr(e), Dr(e, t, ar);
}
function Dr(e, t, r = null) {
  var n = e.equals(t) && (e.f & 8388608) === 0, i = j?.get(e);
  if (!n || i !== void 0 && (i.e || !e.equals.call(i, t))) {
    var s = qe.ensure();
    (e.f & 67110914) === 2050 && zr(
      /** @type {Derived} */
      e
    ), s.capture(e, t, n, !1, r), H !== null && (H.f & 1024) !== 0 && (H.f & 96) === 0 && (Pe === null ? pl([e]) : Pe.push(e));
  } else dt && Ui(e);
  return t;
}
function Vt(e, t = 1) {
  var r = d(e), n = t === 1 ? r++ : r--;
  return Za(e, r), n;
}
function ai(e) {
  _t(e, e.v + 1);
}
let mt = null, Pt = null, re = null, Er = null, se = null;
function wn(e) {
  se = e;
}
function Ar(e) {
  var t = se = {
    reverted_values: new Map(se?.reverted_values),
    derived_cache: /* @__PURE__ */ new Map(),
    parent: se
  };
  for (const [r, n] of e ?? []) t.reverted_values.set(r, n);
  return t;
}
function Ui(e) {
  for (var t = se; t !== null; t = t.parent)
    t.reverted_values.delete(e), t.derived_cache.clear();
}
let j = null, Ot = null, we = null, bn = null;
var tn = /* @__PURE__ */ new Set();
let ir = !1, sr = null, ar = null;
var li = 0, Ft = null, rn = 0;
let Ja = 1, nn = null, oi = 0;
const Tn = [], Fr = [];
function Xa(e) {
  for (let t = Fr.length - 1; t >= 0; t--)
    e.wv >= Fr[t] && Tn[t].push(e);
}
class qe {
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
  #x = !1;
  #f = !1;
  constructor() {
    Pt === null ? mt = Pt = this : (Pt.next = this, this.prev = Pt), Pt = this;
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
    if (re = Er = this, this.#i.length > 0) {
      for (const C of this.#i) {
        var t = this.#t.get(C) ?? 0;
        t <= 1 ? this.#t.delete(C) : this.#t.set(C, t - 1);
      }
      this.#i.length = 0;
    }
    if (se?.derived_cache.clear(), this.started = !0, nn = this.id, this.#a.size > 0) {
      for (const [C, A] of this.#a) this.#m(C, A);
      this.#a.clear();
    }
    this.activate();
    for (var r = sr = [], n = [], i = ar = [], s = oi + 1; this.#n.length > 0; ) {
      li++ > 1e3 && (this.#_(), tl());
      var a = ++oi, l = this.#h(a);
      Tn.push(l), Fr.push(a);
      try {
        for (let C = 0; C < l.length; C++) {
          var u = l[C];
          (u.f & 16384) === 0 && this.#E(u, r, n, a);
        }
      } catch (C) {
        const A = this.#v();
        if (A)
          this.#o(n), this.#o(r), this.#o(this.#n), this.#o(i);
        else {
          for (const D of this.#n)
            Ne(D, 1024);
          for (const D of i)
            Ne(D, 1024);
        }
        this.#n = [];
        for (const D of l)
          Rn(D, 0);
        throw A || this.discard(), C;
      } finally {
        Tn.pop(), Fr.pop();
      }
      if (this.#n.length > 0) {
        for (const C of n) this.#n.push(C);
        for (const C of r) this.#n.push(C);
        n.length = 0, r.length = 0;
      }
    }
    if (re = null, i.length > 0) {
      var f = qe.ensure();
      for (const C of i)
        (C.f & 1024) === 0 && f.schedule(C, 4096);
    }
    if (sr = null, ar = null, this.merge_requests.size > 0) {
      const C = Array.from(this.merge_requests, Ga).filter((A) => A !== this && A.linked && !A.is_fork).sort((A, D) => A.id - D.id);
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
        Rn(C, s);
      return i.length > 0 ? (
        /** @type {Batch} */
        /** @type {unknown} */
        re
      ) : null;
    }
    const E = this.#b();
    if (E)
      return this.#o(n), this.#o(r), E.#T(this), E;
    this.#C(!0), this.#R(this.#e);
    var T = gr, S = qt;
    try {
      gr = !0;
      var v = ui(n);
      ui(r, v);
    } finally {
      gr = T, qt = S;
    }
    this.#s?.resolve();
    var O = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      re
    );
    if (this.#t.size === 0 && (this.#n.length === 0 || O !== null) && this.#_(), O !== null && se !== null)
      for (const [C, A] of se.reverted_values)
        O.previous.get(C)?.wv !== A.wv && se.reverted_values.delete(C);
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
      var a = s.f, l = (a & 96) !== 0, u = l && s.wv < i, f = u || (a & 139264) !== 0 || this.#d(s);
      if (!f && s.fn !== null) {
        l ? (a & 64) !== 0 && (s.wv = i - 1) : (a & 4) !== 0 ? r.push(s) : Un(s) && dr(s);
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
      i !== 0 && (this.#g(n, n.dv === null ? 4096 : i), Ne(n, 1024));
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
    a === void 0 && (a = l?.previous.get(t), a === void 0 && (t.v !== me || (t.f & 4194306) === 0) && (a = {
      v: t.v,
      wv: t.wv,
      e: (t.f & 8388608) !== 0,
      assigned: (t.f & 67108864) !== 0
    }), a !== void 0 && this.previous.set(t, a)), dt ? Ui(t) : a !== void 0 && (se?.reverted_values.set(t, a), se?.derived_cache.clear());
    var u = {
      v: r,
      wv: n ? t.wv : zn(),
      e: i,
      // a write to a derived is an assignment
      assigned: (t.f & 2) !== 0,
      async: (t.f & 4194304) !== 0
    };
    this.current.set(t, u), gr && (qt ??= /* @__PURE__ */ new Set()).add(t), j?.set(t, u), n && Vn(), Ot?.delete(
      /** @type {Derived} */
      t
    ), !this.is_fork && l !== null && l.previous.set(t, u), !this.is_fork && !n && l === null && il(t, u), n || (Ft = null, rn = 0, this.mark(t, 2048, s), Ft = null);
  }
  deactivate() {
    re = Er = j = Ot = we = null;
  }
  flush() {
    var t = Ar(this.previous);
    try {
      if (this.#c(), tn.size > 0)
        for (const r of tn)
          tn.delete(r), r.linked && !r.#f && r.#c();
    } finally {
      li = 0, bn = null, sr = null, ar = null, se = t.parent, this.deactivate();
    }
  }
  discard() {
    this.#R(this.#r);
    for (const t of this.async_deriveds.values())
      t.reject(si);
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
      pt?.size ? pt : null
    );
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    (this.#r ??= /* @__PURE__ */ new Map()).set(
      t,
      pt?.size ? pt : null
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
    t === null || t.size === 0 || (vs(() => {
      for (const [n, i] of t) {
        if (i === null) {
          n(this);
          continue;
        }
        var r = Ar();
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
    if (re === null) {
      const t = re = new qe();
      Er === null && !ir && Mn(() => {
        t.started || t.flush();
      });
    }
    return re;
  }
  /**
   * Make this the current batch, and its view of the world the active one
   */
  activate() {
    re = this, we = this, nn !== this.id && (nn = null);
    {
      j = Ot = null;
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
      if (rn += s, rn > 1e5 && Ft === null && (Ft = /* @__PURE__ */ new Set()), Ft !== null) {
        if (Ft.has(t)) return;
        Ft.add(t);
      }
      for (var a = 0; a < s; a++) {
        var l = i[a], u = l.f, f = (u & 2048) === 0;
        if ((u & 2) !== 0) {
          f && Ne(l, r);
          var o = (
            /** @type {Derived} */
            l
          );
          Ot?.delete(o), this.mark(o, 4096, n);
        } else if (f) {
          var c = (
            /** @type {Effect} */
            l
          );
          (u & 16) !== 0 && lt !== null && (Ne(c, r), lt.add(c)), n !== null ? (Ne(c, r), n.push(c)) : this.schedule(c, r);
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
    if (bn = t, Er === this || !this.started && !this.is_fork && t === P) {
      this.#m(t, r);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && we === null) {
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
    (t.f & 2048) === 0 && Ne(t, r), this.#n.push(t);
  }
  /** @param {boolean} commit whether the effects' runs become global state */
  #C(t = !1) {
    var r = this.records;
    if (r !== null) {
      this.records = null;
      for (const [i, s] of r)
        if ((i.f & 16386) === 0) {
          var n = (i.f & 4194304) !== 0 && vi(s) && !vi(i);
          if (t && !n && (ls(i, s), (i.f & 4194304) !== 0))
            for (let a = mt; a !== null; a = a.next)
              a !== this && !a.records?.has(i) && a.async_deriveds.get(
                /** @type {Effect} */
                i
              )?.reject(si);
          Cl(i);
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
      t === null ? mt = r : t.next = r, r === null ? Pt = t : r.prev = t, this.linked = !1, this.#C();
    }
  }
}
let Qa = null;
function zt(e) {
  return el(e);
}
function el(e) {
  var t = ir, r = we !== re ? we : null;
  ir = !0;
  try {
    for (var n; ; ) {
      if (za(), re === null)
        return (
          /** @type {T} */
          n
        );
      re.flush();
    }
  } finally {
    ir = t, we = r;
  }
}
function tl() {
  try {
    Ia();
  } catch (e) {
    Pr(e, bn);
  }
}
var gr = !1, qt = null;
let lt = null, pt = null;
function rl(e) {
  if ((e.f & 32772) !== 4) return !1;
  for (var t = e.b; t !== null; t = t.parent)
    if (t.is_pending)
      return t.defer_effect(e), !0;
  return !1;
}
function ui(e, t = null) {
  var r = e.length;
  if (r === 0) return t;
  for (var n = 0; n < r; ) {
    var i = e[n++];
    if ((i.f & 24576) === 0 && // don't run if already marked for destruction in the next batch
    // (this can happen if an effect writes a value which e.g. makes an if block falsy)
    !re?.is_skipped(i) && !rl(i) && Un(i)) {
      lt = /* @__PURE__ */ new Set();
      var s = ur;
      if (dr(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && Pn(i), lt?.size > 0) {
        var a = se;
        t !== null && Ar(t);
        var l = pt;
        pt = new Map(t);
        try {
          for (const f of lt) {
            if ((f.f & 24576) !== 0 || re?.is_skipped(f)) continue;
            const o = [f];
            let c = f.parent;
            for (; c !== null; )
              lt.has(c) && (lt.delete(c), o.push(c)), c = c.parent;
            for (let h = o.length - 1; h >= 0; h--) {
              const E = o[h];
              (E.f & 24576) !== 0 || re?.is_skipped(E) || dr(E);
            }
          }
        } finally {
          pt = l, lt?.clear(), se = a;
        }
      }
      if (ur !== s && re !== null && qt !== null)
        for (const f of qt) {
          var u = re.current.get(f);
          u !== void 0 && u.wv > s && (t ??= /* @__PURE__ */ new Map()).set(f, u);
        }
    }
    qt?.clear();
  }
  return lt = null, t;
}
function nl(e, t) {
  for (var r = e.next; r !== null && (r.is_fork || !r.current.has(t)); )
    r = r.next;
  return r;
}
function il(e, t) {
  Vn(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | 8388608 : e.f & -8388609, (e.f & 2) !== 0 && (e.f |= 67108864, hr(
    /** @type {Derived} */
    e
  ));
}
function Rn(e, t) {
  if (!(t !== 0 && (e.f & 32) !== 0 && e.wv < t)) {
    Ne(e, 1024);
    for (var r = e.first; r !== null; )
      Rn(r, t), r = r.next;
  }
}
function sl(e) {
  H === null && (P === null && $a(), Oa()), dt && ka();
}
function al(e, t) {
  var r = t.last;
  r === null ? t.last = t.first = e : (r.next = e, e.prev = r, t.last = e);
}
function ft(e, t) {
  var r = H;
  r !== null && (r.f & 8192) !== 0 && (e |= 8192);
  var n = {
    ctx: De,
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
    r: Vi
  }, i = n;
  if ((e & 4) !== 0)
    sr !== null ? sr.push(n) : qe.ensure().schedule(n, 2048);
  else if (t !== null) {
    try {
      dr(n);
    } catch (a) {
      throw ze(n), a;
    }
    i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && // either `null`, or a singular child
    (i.f & 524288) === 0 && (i = i.first, (e & 16) !== 0 && (e & 65536) !== 0 && i !== null && (i.f |= 65536));
  }
  if (i !== null && (i.parent = r, r !== null && al(i, r), P !== null && (P.f & 2) !== 0 && (e & 64) === 0)) {
    var s = (
      /** @type {Derived} */
      P
    );
    (s.effects ??= []).push(i);
  }
  return n;
}
function ll() {
  return P !== null && !Ge;
}
function ol(e) {
  const t = ft(8, null);
  return Ne(t, 1024), t.teardown = e, t;
}
function Ht(e) {
  sl();
  var t = (
    /** @type {Effect} */
    H.f
  ), r = !P && (t & 32) !== 0 && De !== null && !De.i;
  if (r) {
    var n = (
      /** @type {ComponentContext} */
      De
    );
    (n.e ??= []).push(e);
  } else
    return Gi(e);
}
function Gi(e) {
  return ft(4, e);
}
function ul(e) {
  qe.ensure();
  const t = ft(524352, e);
  return () => {
    ze(t);
  };
}
function fl(e) {
  qe.ensure();
  const t = ft(524352, e);
  return (r = {}) => new Promise((n) => {
    r.outro ? Wt(t, () => {
      ze(t), n(void 0);
    }) : (ze(t), n(void 0));
  });
}
function qi(e) {
  return ft(4, e);
}
function Ki(e, t = 0) {
  return ft(8 | t, e);
}
function te(e, t = [], r = [], n = []) {
  Ua(n, t, r, (i) => {
    ft(8, () => {
      e(...i.map(d));
    });
  });
}
function Yn(e, t = 0) {
  var r = ft(16 | t, e);
  return r;
}
function wt(e) {
  return ft(524320, e);
}
function ji(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const r = dt, n = Hr, i = se, s = P;
    di(!0), Qe(null);
    try {
      t.call(null);
    } catch (a) {
      Pr(a, e.parent);
    } finally {
      di(r, n), wn(i), Qe(s);
    }
  }
}
function Bn(e, t = !1) {
  var r = e.first;
  for (e.first = e.last = null; r !== null; ) {
    var n = r.next;
    (r.f & 64) !== 0 ? Wi(r) : ze(r, t), r = n;
  }
}
function dl(e) {
  for (var t = e.first; t !== null; ) {
    var r = t.next;
    (t.f & 64) !== 0 ? (Pn(t), Wi(t)) : (t.f & 32) === 0 && ze(t), t = r;
  }
}
function Wi(e) {
  e.parent = e.prev = e.next = null, Xa(e);
}
function ze(e, t = !0) {
  var r = !1;
  (t || (e.f & 262144) !== 0) && e.nodes !== null && e.nodes.end !== null && (cl(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), r = !0), e.f |= 33554432, Bn(e, t && !r), Gn(e);
  var n = e.nodes && e.nodes.t;
  if (n !== null)
    for (const s of n)
      s.stop();
  ji(e), e.f ^= 33554432, e.f |= 16384;
  var i = e.parent;
  i !== null && i.first !== null && Pn(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function cl(e, t) {
  for (; e !== null; ) {
    var r = e === t ? null : /* @__PURE__ */ et(e);
    Kn(
      /** @type {ChildNode} */
      e
    ), e = r;
  }
}
function Pn(e) {
  var t = e.parent, r = e.prev, n = e.next;
  r !== null && (r.next = n), n !== null && (n.prev = r), t !== null && (t.first === e && (t.first = n), t.last === e && (t.last = r));
}
function Wt(e, t, r = !0) {
  var n = [];
  e.f |= 256, Zi(e, n, !0);
  var i = () => {
    r && ze(e), t && t();
  }, s = n.length;
  if (s > 0) {
    var a = se, l = () => {
      if (!--s) {
        var f = se;
        try {
          a && (a.derived_cache.clear(), wn(a)), i();
        } finally {
          a && wn(f);
        }
      }
    };
    for (var u of n)
      u.out(l);
  } else
    i();
}
function Zi(e, t, r) {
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
        Zi(i, t, a ? r : !1);
      }
      i = s;
    }
  }
}
function Sr(e) {
  e.f &= -257, Ji(e, !0);
}
function Ji(e, t) {
  if ((e.f & 256) === 0 && (e.f & 8192) !== 0) {
    e.f ^= 8192;
    var r = kn;
    ((e.f & 1024) === 0 || r) && qe.ensure().schedule(e, 4096);
    for (var n = e.first; n !== null; ) {
      var i = n.next, s = (n.f & 65536) !== 0 || (n.f & 32) !== 0;
      Ji(n, s ? t : !1), n = i;
    }
    var a = e.nodes && e.nodes.t;
    if (a !== null)
      for (const l of a)
        (l.is_global || t) && l.in();
  }
}
function Xi(e, t) {
  if (e.nodes)
    for (var r = e.nodes.start, n = e.nodes.end; r !== null; ) {
      var i = r === n ? null : /* @__PURE__ */ et(r);
      ut(t, r), r = i;
    }
}
let fi = !1;
function vl() {
  fi || (fi = !0, Ll(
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
            t[br]?.();
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function _l(e) {
  var t = P, r = H;
  Qe(null), Rt(null);
  try {
    return e();
  } finally {
    Qe(t), Rt(r);
  }
}
function hl(e, t, r, n = r) {
  e.addEventListener(t, () => _l(r));
  const i = (
    /** @type {any} */
    e[br]
  );
  i ? e[br] = () => {
    i(), n(!0);
  } : e[br] = () => n(!0), vl();
}
let dt = !1, Hr = 0;
function di(e, t = ur) {
  dt = e, Hr = t;
}
let Qi = { v: void 0, wv: 0, e: !1, assigned: !1 }, P = null, Ge = !1;
function Qe(e) {
  P = e;
}
let H = null;
function Rt(e) {
  H = e;
}
let Je = null;
function es(e) {
  P !== null && ((P.f & 2097152) !== 0 || (P.f & 2) !== 0) && (Je ??= /* @__PURE__ */ new Set()).add(e);
}
let ae = null, Ie = 0, Kt = null, Pe = null;
function pl(e) {
  Pe = e;
}
let ur = 1, $t = 0, It = $t;
function ci(e) {
  It = e;
}
let Xe = 0, Ve = null, fr = 0;
function Vn() {
  Xe !== 0 && (Ve?.clear(), fr++);
}
function El() {
  Xe = 0, Ve = null;
}
function gl(e) {
  if (Ve !== null) {
    var t = Ve.get(e);
    if (t && t.entry.wv === t.wv) return t.entry;
  }
}
function ml(e, t, r) {
  Ve !== null && r === fr && Ve.set(e, { entry: t, wv: t.wv });
}
function zn(e = !1) {
  return e || Vn(), ++ur;
}
function ts(e) {
  return j === null ? (or(e), e.wv) : (e.f & 2) !== 0 ? yr(
    /** @type {Derived} */
    e
  ).wv : (j.get(e) ?? e).wv;
}
function kr(e, t) {
  if (e !== null) {
    Xe !== 0 && j !== null && (Xe += t.length, Xe > 1e5 && (Ve ??= /* @__PURE__ */ new Map()));
    for (var r = 0; r < t.length; r++)
      if (ts(e[r]) !== t[r]) return !1;
  }
  return !0;
}
function Hn(e, t, r = null) {
  if (e !== null)
    for (var n = 0; n < e.length; n++) {
      var i = e[n];
      if ((i.f & 2) === 0) {
        if (ts(i) > t) return !0;
        continue;
      }
      var s = (
        /** @type {Derived} */
        i
      );
      if (j === null ? or(
        /** @type {Derived} */
        i
      ) : s = yr(
        /** @type {Derived} */
        i
      ), s.wv > t) {
        var a = s === i ? (i.f & 67108864) !== 0 : !("dv" in s);
        if (a) return !0;
        if (r === null)
          r = /* @__PURE__ */ new Set();
        else if (r.has(s))
          continue;
        if (Hn(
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
function rs(e) {
  return (e.f & 4194320) !== 0 && we?.get_record(e) || e;
}
function Un(e) {
  var t = e.f;
  if ((t & 6144) === 0)
    return !1;
  if ((t & 67108864) !== 0) {
    if (Hn(e.deps, e.wv)) return !0;
  } else {
    if ((t & 2048) !== 0)
      return !0;
    var r = rs(e), n = r.deps, i = r.dv;
    if (i === null) return !0;
    if (j === null) {
      var s = Xe !== 0, a = fr;
      if (s && (Xe += i.length, Xe > 1e5 && (Ve ??= /* @__PURE__ */ new Map(), (t & 512) === 0 && Ve.get(
        /** @type {Derived} */
        e
      ) === null)))
        return !1;
      for (var l = 0, u = i.length; l < u; l++) {
        var f = (
          /** @type {Value[]} */
          n[l]
        );
        if (or(f), f.wv !== i[l]) return !0;
      }
      s && (t & 514) === 2 && a === fr && Ve?.set(
        /** @type {Derived} */
        e,
        null
      );
    } else if (!kr(n, i))
      return !0;
  }
  return (t & 512) !== 0 && Ne(e, 1024), !1;
}
function ns(e, t, r) {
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
        r.add(l), ns(l, t, r);
      } else t === a && qe.ensure().schedule(t, i);
    }
}
let Ut = null;
function vi({ deps: e, dv: t }) {
  return t === null || t.some((r, n) => (
    /** @type {Value[]} */
    e[n].wv !== r
  ));
}
function wl(e) {
  return (e & 4194304) === 0 && (e & 32784) !== 32784 ? !1 : we !== null && we === re;
}
function is(e) {
  var t = ae, r = Ie, n = Kt, i = Pe, s = P, a = Je, l = De, u = Ge, f = It, o = e.f;
  ae = /** @type {null | Value[]} */
  null, Ie = 0, Kt = null, Pe = null, P = (o & 96) === 0 ? e : null, Je = null, xr(e.ctx), Ge = !1, It = ++$t;
  var c = Ut;
  Ut = null;
  try {
    e.f |= 2097152;
    var h = (
      /** @type {Function} */
      e.fn
    ), E = h();
    if (e.f |= 32768, _i(e, o, E, !1), Mi() && Pe !== null && !Ge && // bail out if the effect didn't read anything
    (ae !== null || Ie > 0) && (e.f & 6146) === 0)
      for (var T = 0; T < /** @type {Source[]} */
      Pe.length; T++)
        ns(
          Pe[T],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if ($t++, s.deps !== null)
        for (let v = 0; v < r; v += 1)
          s.deps[v].rv = $t;
      if (t !== null)
        for (const v of t)
          v.rv = $t;
      Pe !== null && (i === null ? i = Pe : i.push(.../** @type {Source[]} */
      Pe));
    }
    return E;
  } catch (v) {
    var S = v;
    try {
      S = Fa(v);
    } finally {
      _i(e, o, S, S === v);
    }
    return S;
  } finally {
    Ut?.signal, e.f ^= 2097152, ae = t, Ie = r, Kt = n, Pe = i, P = s, Je = a, xr(l), Ge = u, It = f, Ut = c;
  }
}
function _i(e, t, r, n) {
  var i = e.deps, s = Ie + (ae === null ? 0 : ae.length), a = e.dv;
  if ((e.f & 16384) === 0) {
    if ((t & 2) !== 0 && dt) {
      for (var l = 0, u = 0; u < s; u++) {
        var f = u < Ie ? (
          /** @type {Value[]} */
          i[u]
        ) : (
          /** @type {Value[]} */
          ae[u - Ie]
        );
        l = Math.max(l, cs(f));
      }
      Qi = {
        v: r,
        wv: l,
        e: n,
        assigned: (t & 67108864) !== 0
      };
      return;
    }
    if ((t & 2) !== 0 && j === null && mt !== null && mt.next !== null && as(
      /** @type {Derived} */
      e,
      t
    ), ae === null && j === null && a !== null && s === i?.length && e.edges === i && (t & 4194320) === 0) {
      for (var o = 0; o < s; o++) a[o] = i[o].wv;
      a.length !== s && (a.length = s), (t & 2) !== 0 && ss(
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
function ss(e, t, r) {
  var n = e.f & -67108865;
  (r || (n & 8388608) !== 0 || !e.equals(t)) && (e.v = t, e.wv = zn(!0), n = r ? n | 8388608 : n & -8388609), e.f = n, hr(e);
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
  (ae !== null || Ie !== l?.length) && (u = Ie === 0 ? ae : (
    /** @type {Value[]} */
    l.slice(0, Ie).concat(ae ?? [])
  ));
  for (var f = !s && j === null && e.dv !== null ? e.dv : [], o = 0; o < r; o++) {
    var c = (
      /** @type {Value[]} */
      u[o]
    );
    f[o] = Tl(c), j !== null && (t & 2) !== 0 && (f[o] !== c.wv || (c.f & 1026) === 2) && (s = !0);
  }
  f.length !== r && (f.length = r), !s && j !== null && (t & 2) !== 0 && as(
    /** @type {Derived} */
    e,
    t
  );
  var h = s || os(e), E = ll() && (e.f & 512) !== 0, T = e.edges;
  if (s && T !== null) {
    if (ae !== null) {
      e.edges = T = T.slice();
      for (c of ae)
        Jt.call(T, c) || (T.push(c), E && (c.reactions ??= []).push(e));
    }
  } else if (!h && T === l) {
    if (T !== null)
      for (o = Ie; o < T.length; o++) Or(e, T[o]);
    if (E && ae !== null)
      for (c of ae) (c.reactions ??= []).push(e);
    e.edges = u;
  } else {
    var S = new Set(u);
    if (h)
      for (var v = mt; v !== null; v = v.next)
        for (c of v.records?.get(e)?.deps ?? []) S.add(c);
    var O = h ? Array.from(S) : u;
    for (c of T ?? [])
      S.delete(c) || Or(e, c);
    if (E)
      for (c of S) (c.reactions ??= []).push(e);
    e.edges = O;
  }
  if (s) {
    var C = (
      /** @type {Batch} */
      we
    );
    (C.records ??= /* @__PURE__ */ new Map()).set(
      e,
      (t & 2) !== 0 ? {
        deps: u,
        dv: f,
        v: n,
        e: i,
        wv: Rl(
          /** @type {Derived} */
          e,
          C,
          n,
          i
        ),
        ac: Ut
      } : { deps: u, dv: f, ac: Ut }
    );
  } else
    e.deps = u, e.dv = f, (t & 2) !== 0 && (ss(
      /** @type {Derived} */
      e,
      n,
      i
    ), we?.records?.delete(e));
}
function as(e, t) {
  var r = e.dv;
  if (
    // no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
    !(r === null || r.length === 0 || // an assigned value isn't a run, see `get_view`
    (t & 67108864) !== 0)
  )
    for (var n, i = mt; i !== null; i = i.next)
      i !== we && !i.records?.has(e) && (n ??= {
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
      Ot
    ), r = t.get(
      /** @type {Derived} */
      e
    );
    return r !== void 0 ? r.wv : Kt?.get(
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
  return zn(!0);
}
function ls(e, t) {
  if (e.deps = t.deps, e.dv = (e.f & 2) !== 0 ? t.dv.slice() : t.dv, (e.f & 2) !== 0) {
    var r = (
      /** @type {Derived} */
      e
    );
    r.v = t.v, r.wv = /** @type {number} */
    t.wv, r.f = (t.e ? r.f | 8388608 : r.f & -8388609) & -67108865, hr(r);
  }
  e.ac = t.ac ?? null, t.ac = null;
}
function os(e) {
  for (var t = mt; t !== null; t = t.next)
    if (t.records?.has(e)) return !0;
  return !1;
}
function Cl(e) {
  var t = e.edges, r = e.deps;
  if (!(t === r || os(e))) {
    for (
      var n of
      /** @type {Value[]} */
      t
    )
      (r === null || !Jt.call(r, n)) && Or(e, n);
    e.edges = r;
  }
}
function us(e, t) {
  var r = e.reactions ??= [];
  Jt.call(r, t) || r.push(t);
}
function Or(e, t) {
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
  (ae === null || !Jt.call(ae, t))) {
    var s = (
      /** @type {Derived} */
      t
    );
    (s.f & 512) !== 0 && (s.f ^= 512, Ot?.delete(s)), s.v !== me && hr(s), Wa(s), Gn(s);
  }
}
function Gn(e) {
  var t = e.edges;
  if (t !== null)
    for (var r = 0; r < t.length; r++)
      Or(e, t[r]);
}
function dr(e) {
  var t = e.f;
  if ((t & 16384) === 0) {
    Ne(e, 1024);
    var r = H;
    H = e;
    try {
      if ((t & 16777232) !== 0 ? dl(e) : Bn(e), ji(e), (e.f & 16384) !== 0) return;
      var n = is(e);
      e.teardown = typeof n == "function" ? n : null, (t & 96) === 0 && (e.wv = ur);
      var i;
      $i && Va && (e.f & 2048) !== 0 && e.edges;
    } finally {
      H = r;
    }
  }
}
function d(e) {
  var t = e.f, r = (t & 2) !== 0, n = !1, i = null;
  if (P !== null && !Ge) {
    var s = H !== null && (H.f & 16384) !== 0;
    if (!s && (Je === null || !Je.has(e))) {
      n = r && (e.f & 512) === 0 && (P.f & 512) !== 0;
      var a = P.deps;
      if ((P.f & 2097152) !== 0)
        e.rv < $t && (e.rv = $t, ae === null && a !== null && a[Ie] === e ? Ie++ : ae === null ? ae = [e] : ae.push(e));
      else {
        i = P;
        var l = P.edges;
        (l === null || !Jt.call(l, e)) && (P.edges = l === null ? [e] : [...l, e]), us(e, P);
      }
    }
  }
  if (dt) {
    var u = ds(e);
    if (u !== void 0) {
      if (u.e) throw u.v;
      return u.v;
    }
  }
  var f;
  if (r) {
    var o = (
      /** @type {Derived} */
      e
    ), c = (o.f & 32768) === 0;
    if (n && (o.f |= 512), (t & 512) === 0 && !c && Xe === 0) {
      Xe = 1;
      try {
        j === null ? or(o) : f = yr(o);
      } finally {
        El();
      }
    } else j === null ? or(o) : f = yr(o);
    if (f !== void 0 && (o.f & 512) === 0 && P !== null && !Ge && (P.f & 2097152) !== 0) {
      var h = (Kt ??= /* @__PURE__ */ new Map()).get(o);
      Kt.set(o, h === void 0 || h === f.wv ? f.wv : -1);
    }
    n && !c && (zi(o), fs(o));
  } else j !== null && (f = j.get(e));
  if (i !== null && xl(i, e, f === void 0 ? e.wv : f.wv), f !== void 0 && f !== e) {
    if (f.e) throw f.v;
    return f.v;
  }
  if ((e.f & 8388608) !== 0)
    throw e.v;
  return e.v;
}
function xl(e, t, r) {
  var n = rs(e), i = n.deps;
  n.dv !== null && (i === null || !Jt.call(i, t)) && (n.deps = i === null ? [t] : [...i, t], n.dv.push(r));
}
function fs(e) {
  if (e.f |= 512, e.edges !== null)
    for (const t of e.edges)
      us(t, e), (t.f & 2) !== 0 && (t.f & 512) === 0 && (zi(
        /** @type {Derived} */
        t
      ), fs(
        /** @type {Derived} */
        t
      ));
}
function ds(e) {
  var t = e.wv > Hr ? void 0 : se?.reverted_values.get(e);
  if ((e.f & 2) === 0) return t;
  var r = (
    /** @type {Derived} */
    e
  ), n = (se ?? Ar()).derived_cache, i = n.get(r);
  if (i !== void 0) return i;
  var s = t ?? j?.get(r), a = s === void 0 ? (r.f & 67108864) !== 0 : s.assigned, l = s === void 0 && !a ? r.dv : null, u = r.deps ?? [], f = a || l !== null, o = l?.length ?? u.length;
  s ??= {
    v: r.v,
    wv: r.wv,
    e: (r.f & 8388608) !== 0,
    assigned: (r.f & 67108864) !== 0
  };
  for (var c = 0; f && c < o; c++) {
    var h = cs(u[c]);
    f = l === null ? h <= s.wv : h === l[c];
  }
  return f ? i = s : (zr(r), i = Qi, s.wv < i.wv && !s.e && !i.e && r.equals.call(s, i.v) && (i.wv = s.wv)), n.set(r, i), i;
}
function cs(e) {
  return (ds(e) ?? j?.get(e) ?? e).wv;
}
function vs(e) {
  var t = Ge;
  try {
    return Ge = !0, e();
  } finally {
    Ge = t;
  }
}
function sn(e) {
  return (j?.get(e) ?? e).v;
}
function hi(e) {
  var t = dt && e.wv <= Hr ? se?.reverted_values.get(e) : void 0;
  return (t ?? j?.get(e) ?? e).v;
}
function We(e) {
  if (typeof e != "object" || e === null || Gt in e || Ai in e)
    return e;
  const t = Ii(e);
  if (t !== xa && t !== ya)
    return e;
  var r = /* @__PURE__ */ new Map(), n = Yr(e), i = /* @__PURE__ */ G(0), s = It, a = (u) => {
    if (It === s)
      return u();
    var f = P, o = It;
    Qe(null), ci(s);
    var c = u();
    return Qe(f), ci(o), c;
  };
  n && r.set("length", /* @__PURE__ */ G(
    /** @type {any[]} */
    e.length
  ));
  var l = (u, f) => a(() => {
    var o = f?.writable ? f.value : me, c = /* @__PURE__ */ G(o);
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
      defineProperty(u, f, o) {
        (!("value" in o) || o.configurable === !1 || o.enumerable === !1 || o.writable === !1) && Ma(), nr(i);
        var c = r.get(f);
        return c === void 0 ? a(() => {
          var h = /* @__PURE__ */ G(o.value);
          return r.set(f, h), h;
        }) : _t(c, o.value, !0), !0;
      },
      deleteProperty(u, f) {
        nr(i);
        var o = r.get(f);
        return o === void 0 && f in u && (o = l(f, ht(u, f)), r.set(f, o)), o !== void 0 && (_t(o, me), ai(i)), !0;
      },
      get(u, f, o) {
        if (f === Gt)
          return e;
        var c = r.get(f), h = f in u;
        if (c === void 0 && (!h || ht(u, f)?.writable) && (c = a(() => {
          var T = We(h ? u[f] : me), S = /* @__PURE__ */ G(T);
          return S;
        }), r.set(f, c)), c !== void 0) {
          var E = d(c);
          return E === me ? void 0 : E;
        }
        return Reflect.get(u, f, o);
      },
      getOwnPropertyDescriptor(u, f) {
        this.has?.(u, f);
        var o = Reflect.getOwnPropertyDescriptor(u, f), c = r.get(f);
        if (c !== void 0) {
          var h = d(c);
          if (h === me)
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
      has(u, f) {
        if (f === Gt)
          return !0;
        var o = r.get(f), c = o === void 0 && Reflect.has(u, f);
        if (o !== void 0 || (H !== null || P !== null) && (!c || ht(u, f)?.writable)) {
          o === void 0 && (o = a(() => {
            var E = c ? We(u[f]) : me, T = /* @__PURE__ */ G(E);
            return T;
          }), r.set(f, o));
          var h = d(o);
          return h !== me;
        }
        return c;
      },
      set(u, f, o, c) {
        nr(i);
        var h = r.get(f), E = f in u;
        if (n && f === "length")
          for (var T = o; T < sn(
            /** @type {Source<number>} */
            h
          ); T += 1) {
            var S = r.get(T + "");
            S === void 0 && T in u && (S = l(T + "", ht(u, T)), r.set(T + "", S)), S !== void 0 && _t(S, me);
          }
        var v = ht(u, f);
        if (h === void 0)
          (!E || v?.writable) && (h = l(f, v), _t(h, We(o)), r.set(f, h));
        else {
          E = sn(h) !== me;
          var O = a(() => We(o));
          _t(h, O);
        }
        if (v?.set && v.set.call(c, o), !E) {
          if (n && typeof f == "string") {
            var C = (
              /** @type {Source<number>} */
              r.get("length")
            ), A = Number(f);
            Number.isInteger(A) && A >= sn(C) && _t(C, A + 1);
          }
          ai(i);
        }
        return !0;
      },
      ownKeys(u) {
        d(i);
        var f = Reflect.ownKeys(u).filter((h) => {
          var E = r.get(h);
          return E === void 0 || hi(E) !== me;
        });
        for (var [o, c] of r)
          hi(c) !== me && !(o in u) && f.push(o);
        return f;
      },
      setPrototypeOf() {
        Ya();
      }
    }
  );
}
function pi(e) {
  try {
    if (e !== null && typeof e == "object" && Gt in e)
      return e[Gt];
  } catch {
  }
  return e;
}
function _s(e, t) {
  return Object.is(pi(e), pi(t));
}
var Ei, hs = Li, ps = Li;
function yl() {
  if (Ei === void 0) {
    Ei = window;
    var e = Element.prototype, t = Node.prototype, r = Text.prototype;
    hs = ht(t, "firstChild").get, ps = ht(t, "nextSibling").get, ii(e) && (e[hn] = void 0, e[Fi] = null, e[pn] = void 0, e.__e = void 0), ii(r) && (r[En] = void 0);
  }
}
function Nl(e) {
  return document.createTextNode(e);
}
function cr() {
  return document.createTextNode("");
}
function Zt() {
  return document.createTextNode("");
}
// @__NO_SIDE_EFFECTS__
function Ct(e) {
  return (
    /** @type {TemplateNode | null} */
    hs.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function et(e) {
  return (
    /** @type {TemplateNode | null} */
    ps.call(e)
  );
}
function m(e, t) {
  if (!M)
    return /* @__PURE__ */ Ct(e);
  var r = /* @__PURE__ */ Ct(Y);
  if (r === null)
    r = /** @type {TemplateNode} */
    ut(Y, cr());
  else if (t && tt(r) !== vr) {
    var n = cr();
    return xt(r, n), Le(n), n;
  }
  return t && Ur(
    /** @type {Text} */
    r
  ), Le(r), r;
}
function Ue(e, t = !1) {
  if (!M) {
    var r = /* @__PURE__ */ Ct(e);
    return Al(r) && Mt(r) === "" ? /* @__PURE__ */ et(r) : r;
  }
  if (t) {
    if (tt(Y) !== vr) {
      var n = cr();
      return Y && xt(Y, n), Le(n), n;
    }
    Ur(
      /** @type {Text} */
      Y
    );
  }
  return Y;
}
function R(e, t = !1) {
  if (!M)
    return /* @__PURE__ */ Ct(e);
  var r = m(e, t);
  return p(e), r;
}
function _(e, t = 1, r = !1) {
  let n = M ? Y : e;
  for (var i; t--; )
    i = n, n = /** @type {TemplateNode} */
    /* @__PURE__ */ et(n);
  if (!M)
    return n;
  if (r) {
    if (tt(n) !== vr) {
      var s = cr();
      return n === null ? i && Fl(i, s) : xt(n, s), Le(s), s;
    }
    Ur(
      /** @type {Text} */
      n
    );
  }
  return Le(n), n;
}
function Es(e) {
  e.textContent = "";
}
function gs() {
  if (pt === null) return !1;
  var e = (
    /** @type {Effect} */
    H.f
  );
  return (e & 32768) !== 0;
}
function ms(e, t, r) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElement(e)
  );
}
function $r() {
  return document.createDocumentFragment();
}
function Dl(e = "") {
  return document.createComment(e);
}
function ws(e, t, r = "") {
  if (t.startsWith("xlink:")) {
    e.setAttributeNS("http://www.w3.org/1999/xlink", t, r);
    return;
  }
  return e.setAttribute(t, r);
}
function Ur(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && tt(t) === vr; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
function Al(e) {
  return e instanceof Comment;
}
function tt(e) {
  if (e != null)
    return e.nodeType;
}
function qn(e) {
  return e.nodeName;
}
function bs(e) {
  return (
    /** @type {TemplateNode | null} */
    e.lastChild
  );
}
function Ts(e) {
  return (
    /** @type {TemplateNode | null} */
    e.parentNode
  );
}
function ut(e, t) {
  return e.appendChild(t);
}
function xt(e, t) {
  e.before(t);
}
function Fl(e, t) {
  e.after(t);
}
function Kn(e) {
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
function Mt(e) {
  return e.nodeValue;
}
function Gr(e, t) {
  return e.getAttribute(t);
}
function qr(e, t) {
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
yl();
const Vl = "5";
typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(Vl);
const zl = ":host{display:block}.bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.bar.start{justify-content:flex-start;gap:8px}.tabs{display:flex;gap:6px;flex-wrap:wrap}.tab{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid transparent;background:transparent;color:var(--nx-muted, #697584);font:inherit;cursor:pointer}.tab:hover{color:var(--nx-ink, #18222e)}.tab.active{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);font-weight:600}.panel{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px}h2,h3{margin:0 0 10px;font-size:1.05rem}.detail-title{font-size:1.2rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:14px}.card{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);display:flex;flex-direction:column;gap:2px;color:var(--nx-muted, #697584)}.num{font-size:1.8rem;font-weight:700;color:var(--nx-ink, #18222e)}.kv{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:6px 18px;margin:0}.kv dt{color:var(--nx-muted, #697584)}.kv dd{margin:0;overflow-wrap:anywhere}.mono{font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.9em}.muted{color:var(--nx-muted, #697584)}.small{font-size:.85em;margin:8px 0 0}.list{margin:0;padding-left:18px}.badge{display:inline-block;padding:2px 10px;border-radius:99px;font-size:.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e)}.badge.ok{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854)}.badge.warn{background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117)}.badge.bad{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e)}.meters{display:grid;gap:14px;margin-bottom:14px}.meter{height:10px;border-radius:99px;background:var(--nx-line, #e2e7ec);overflow:hidden;margin-top:4px}.meter span{display:block;height:100%;background:var(--nx-accent, #286854)}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top}th{color:var(--nx-muted, #697584);font-weight:600;font-size:.85rem}.link{background:none;border:0;padding:0;min-height:28px;font:inherit;font-weight:600;color:var(--nx-accent, #286854);cursor:pointer;text-align:left}.link:hover{text-decoration:underline}.alert{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px}.alert p{margin:0 0 8px}.btn{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer}.btn:hover{border-color:var(--nx-accent, #286854)}.btn:focus-visible,.tab:focus-visible,.link:focus-visible,select:focus-visible,.log:focus-visible{outline:2px solid var(--nx-accent, #286854);outline-offset:2px}.tail{display:flex;align-items:center;gap:8px;color:var(--nx-muted, #697584)}select{min-height:36px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;padding:0 8px}.log{margin:10px 0 0;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--nx-bg, #f5f6f8);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius-sm, 8px);padding:12px;font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.85rem}";
let Xt = null;
function Hl(e) {
  e && (Xt || (Xt = new CSSStyleSheet(), Xt.replaceSync(zl)), e.adoptedStyleSheets.includes(Xt) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, Xt]));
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
const er = /* @__PURE__ */ Symbol("events"), an = /* @__PURE__ */ Symbol("propagation stopped at"), Rs = /* @__PURE__ */ new Set(), Cn = /* @__PURE__ */ new Set();
function Et(e, t, r) {
  (t[er] ??= {})[e] = r;
}
function Cs(e) {
  for (var t = 0; t < e.length; t++)
    Rs.add(e[t]);
  for (var r of Cn)
    r(e);
}
const mr = /* @__PURE__ */ new Map();
function Kl(e) {
  var t = /* @__PURE__ */ new Set(), r = (n) => {
    for (var i = 0; i < n.length; i++) {
      var s = n[i];
      if (!t.has(s)) {
        t.add(s);
        var a = ql(s);
        for (const f of [e, document]) {
          var l = mr.get(f);
          l === void 0 && (l = /* @__PURE__ */ new Map(), mr.set(f, l));
          var u = l.get(s);
          u === void 0 ? (f.addEventListener(s, gi, { passive: a }), l.set(s, 1)) : l.set(s, u + 1);
        }
      }
    }
  };
  return r(Br(Rs)), Cn.add(r), () => {
    for (var n of t)
      for (const a of [e, document]) {
        var i = (
          /** @type {Map<string, number>} */
          mr.get(a)
        ), s = (
          /** @type {number} */
          i.get(n)
        );
        --s == 0 ? (a.removeEventListener(n, gi), i.delete(n), i.size === 0 && mr.delete(a)) : i.set(n, s);
      }
    Cn.delete(r);
  };
}
let ln = null, on = !1;
function gi(e) {
  var t = this, r = e.cancelBubble;
  if (!(r && e[an] === t)) {
    r || delete e[an];
    var n = (
      /** @type {Node} */
      t.ownerDocument
    ), i = e.type, s = e.composedPath?.() || [], a = (
      /** @type {null | Element} */
      s[0] || e.target
    );
    ln = e, on || (on = !0, setTimeout(() => {
      on = !1, ln = null;
    }));
    var l = 0, u = ln === e && e[er];
    if (u) {
      var f = s.indexOf(u);
      if (f !== -1 && (t === document || t === /** @type {any} */
      window)) {
        e[er] = t;
        return;
      }
      var o = s.indexOf(t);
      if (o === -1)
        return;
      f <= o && (l = f);
    }
    if (a = /** @type {Element} */
    s[l] || e.target, a !== t) {
      lr(e, "currentTarget", {
        configurable: !0,
        get() {
          return a || n;
        }
      });
      var c = P, h = H;
      Qe(null), Rt(null);
      try {
        for (var E, T = []; a !== null && a !== t; ) {
          try {
            var S = a[er]?.[i];
            S != null && (!/** @type {any} */
            a.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e.target === a) && S.call(a, e);
          } catch (v) {
            E ? T.push(v) : E = v;
          }
          if (e.cancelBubble) {
            r || (e[an] = t);
            break;
          }
          l++, a = l < s.length ? (
            /** @type {Element} */
            s[l]
          ) : null;
        }
        if (E) {
          for (let v of T)
            queueMicrotask(() => {
              throw v;
            });
          throw E;
        }
      } finally {
        a = null, e[er] = t, delete e.currentTarget, Qe(c), Rt(h);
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
  var t = ms("template");
  return $l(t, Wl(e.replaceAll("<!>", "<!---->"))), t.content;
}
function bt(e, t) {
  var r = (
    /** @type {Effect} */
    H
  );
  r.nodes === null && (r.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function x(e, t) {
  var r = (t & ga) !== 0, n, i = !e.startsWith("<!>");
  return () => {
    if (M)
      return bt(Y, null), Y;
    n === void 0 && (n = Zl(i ? e : "<!>" + e), r || (n = /** @type {TemplateNode} */
    /* @__PURE__ */ Ct(n)));
    var s = (
      /** @type {TemplateNode} */
      Il(n, !0)
    );
    if (r) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Ct(s)
      ), l = (
        /** @type {TemplateNode} */
        bs(s)
      );
      bt(a, l);
    } else
      bt(s, s);
    return s;
  };
}
function xn(e = "") {
  if (!M) {
    var t = Nl(e + "");
    return bt(t, t), t;
  }
  var r = Y;
  return tt(r) !== vr ? (xt(r, r = cr()), Le(r)) : Ur(
    /** @type {Text} */
    r
  ), bt(r, r), r;
}
function un() {
  if (M)
    return bt(Y, null), Y;
  var e = $r(), t = Dl(""), r = Zt();
  return ut(e, t), ut(e, r), bt(t, r), e;
}
function g(e, t) {
  if (M) {
    var r = (
      /** @type {Effect & { nodes: EffectNodes }} */
      H
    );
    ((r.f & 32768) === 0 || r.nodes.end === null) && (r.nodes.end = Y), Mr();
    return;
  }
  e !== null && xt(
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
        H
      );
      a.b = this, a.f |= 128, n(s);
    }, this.parent = /** @type {Effect} */
    H.b, this.transform_error = i ?? this.parent?.transform_error ?? ((s) => s), this.#s = Yn(() => {
      if (M) {
        const s = Sn(
          /** @type {TemplateNode} */
          this.#r
        );
        if (Mr(), s.startsWith(gn)) {
          const l = JSON.parse(s.slice(gn.length));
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
      this.#a = wt(() => this.#i(this.#e));
    } catch (r) {
      t && Ze(!0), this.error(r);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #d(t) {
    const r = this.#t.failed, { reset: n, invoke_onerror: i } = this.#h(t);
    Mn(i), r && (this.#l = wt(() => {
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
        r = !0, n && Pa(), this.#l !== null && Wt(this.#l, () => {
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
          Pr(a, this.#s && this.#s.parent);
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
      this.local_pending_count = 0, this.#a = wt(() => {
        this.#i(this.#e);
      });
      const n = kn ? this.#t.pending : void 0;
      var t = qe.ensure(), r;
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
    var r = H, n = P, i = De;
    Rt(this.#s), Qe(this.#s), xr(this.#s.ctx);
    try {
      return qe.ensure(), t();
    } finally {
      Rt(r), Qe(n), xr(i);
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
    this.is_pending = !1, this.#n && Wt(this.#n, () => {
      this.#n = null;
    }), this.#u && (xt(this.#e, this.#u), this.#u = null);
  }
  /**
   * @param {Effect[]} queue
   */
  queue_effects(t) {
    for (const r of this.#f)
      Ne(r, 2048), t.push(r);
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
  (e[En] ??= Mt(e)) && (e[En] = r, kl(e, `${r}`));
}
function xs(e, t) {
  return ys(e, t);
}
function Ql(e, t) {
  t.intro = t.intro ?? !1;
  const r = t.target, n = M, i = Y;
  try {
    for (var s = /* @__PURE__ */ Ct(r); s && (tt(s) !== _r || Mt(s) !== ki); )
      s = /* @__PURE__ */ et(s);
    if (!s)
      throw Tt;
    Ze(!0), Le(
      /** @type {Comment} */
      s
    );
    const a = ys(e, { ...t, anchor: s });
    return Ze(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== Tt && console.warn("Failed to hydrate: ", a), t.recover === !1 && La(), Es(r), Ze(!1), xs(e, t);
  } finally {
    Ze(n), Le(i);
  }
}
function ys(e, t) {
  return eo(e, t);
}
function eo(e, { target: t, anchor: r, props: n = {}, events: i, context: s, intro: a = !0, transformError: l, renderer: u }) {
  var f = void 0, o = fl(() => {
    var c = r ?? /** @type {Text} */
    ut(
      /** @type {Node} */
      t,
      Zt()
    );
    new Xl(
      /** @type {TemplateNode} */
      c,
      {
        pending: () => {
        }
      },
      (E) => {
        $n({});
        var T = (
          /** @type {ComponentContext} */
          De
        );
        if (s && (T.c = s), i && (n.$$events = i), M && bt(
          /** @type {TemplateNode} */
          E,
          null
        ), f = e(E, n) || Ln(), M && (H.nodes.end = Y, Y === null || tt(Y) !== _r || Mt(Y) !== Fn))
          throw Lr(), Tt;
        In();
      },
      l
    );
    var h = u ? null : Kl(
      /** @type {EventTarget} */
      t
    );
    return () => {
      if (h?.(), c !== r) {
        var E = Ts(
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
  return yn.set(f, o), f;
}
let yn = /* @__PURE__ */ new WeakMap();
function to(e, t) {
  const r = yn.get(e);
  return r ? (yn.delete(e), r(t)) : Promise.resolve();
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
    this.anchor = t, this.#s = r, this.#a = Vi;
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
        Sr(n), this.#i.delete(r);
      else {
        var i = this.#t.get(r);
        i && (Sr(i.effect), this.#r.set(r, i.effect), this.#t.delete(r), Kn(
          /** @type {ChildNode} */
          bs(i.fragment)
        ), xt(this.anchor, i.fragment), n = i.effect, n.f &= -33554433);
      }
      this.#l(t);
      for (const [s, a] of this.#r) {
        if (s === r || this.#i.has(s)) continue;
        const l = () => {
          if (Array.from(this.#e.values()).includes(s)) {
            var f = $r();
            Xi(a, f), ut(f, Zt()), this.#t.set(s, { effect: a, fragment: f });
          } else
            ze(a);
          this.#i.delete(s), this.#r.delete(s);
        };
        this.#s || !n ? (this.#i.add(s), Wt(a, l, !1)) : l();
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
      re
    ), i = gs();
    if (r && !this.#r.has(t) && !this.#t.has(t))
      if (i) {
        var s = $r(), a = Zt();
        ut(s, a);
        var l = wt(() => r(a));
        l.f |= 33554432, n.unskip_new_effect(l), this.#t.set(t, { effect: l, fragment: s });
      } else
        this.#r.set(
          t,
          wt(() => r(this.anchor))
        );
    if (this.#e.set(n, t), i) {
      for (const [f, o] of this.#r)
        f === t ? n.unskip_effect(o) : n.skip_effect(o);
      for (const [f, o] of this.#t)
        f === t ? n.unskip_effect(o.effect) : n.skip_effect(o.effect);
      n.oncommit(this.#n), n.ondiscard(this.#l);
    } else if (M && (this.anchor = Y), this.#n(n), n !== null && n.has_skipped_branches) {
      var u = this.#r.get(t);
      u !== void 0 && n.unskip_effect(u);
    }
  }
}
function ee(e, t, r = !1) {
  var n;
  M && (n = Y, Mr());
  var i = new ro(e), s = r ? 65536 : 0;
  function a(l, u) {
    if (M) {
      var f = Sn(
        /** @type {TemplateNode} */
        n
      );
      if (l !== parseInt(f.substring(1))) {
        var o = mn();
        Le(o), i.anchor = o, Ze(!1), i.ensure(l, u), Ze(!0);
        return;
      }
    }
    i.ensure(l, u);
  }
  Yn(() => {
    var l = !1;
    t((u, f = 0) => {
      l = !0, a(f, u);
    }), l || a(-1, null);
  }, s);
}
const mi = [...` 	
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
          (a === 0 || mi.includes(n[a - 1])) && (l === n.length || mi.includes(n[l])) ? n = (a === 0 ? "" : n.substring(0, a)) + n.substring(l + 1) : a = l;
        }
  }
  return n === "" ? null : n;
}
function wi(e, t = !1) {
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
    return Array.isArray(t) ? (n = t[0], i = t[1]) : n = t, n && (r += wi(n)), i && (r += wi(i, !0)), r = r.trim(), r === "" ? null : r;
  }
  return String(e);
}
function gt(e, t) {
  return t;
}
function so(e, t, r) {
  for (var n = [], i = t.length, s, a = 0; a < i; a++) {
    let o = t[a];
    Wt(
      o,
      () => {
        if (s) {
          if (s.pending.delete(o), s.done.add(o), s.pending.size === 0) {
            var c = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            Nn(e, Br(s.done)), c.delete(s), c.size === 0 && (e.outrogroups = null);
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
      ), f = (
        /** @type {Element} */
        Ts(u)
      );
      Es(f), ut(f, u), e.items.clear();
    }
    Nn(e, t, !l);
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
function Ns(e) {
  var t = /* @__PURE__ */ new Set();
  for (const r of e.pending.values())
    for (const n of r)
      t.add(
        /** @type {EachItem} */
        e.items.get(n).e
      );
  return t;
}
function Nn(e, t, r = !0) {
  for (var n = e.pending.size > 0 ? Ns(e) : void 0, i = 0; i < t.length; i++) {
    var s = t[i];
    if (n?.has(s)) {
      s.f |= 33554432;
      const a = $r();
      Xi(s, a), s !== e.effect.last && (He(e, s.prev, s.next), He(e, e.effect.last, s), He(e, s, null));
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
var bi = /* @__PURE__ */ new WeakMap(), Ti = {};
function Ri() {
  var e = bi.get(Ti);
  if (e) return e;
  var t = Zt();
  return bi.set(Ti, t), t;
}
function $e(e, t, r, n, i, s = null) {
  var a = e, l = /* @__PURE__ */ new Map(), u = (t & Si) !== 0;
  if (u) {
    var f = (
      /** @type {Element} */
      e
    );
    a = M ? Le(/* @__PURE__ */ Ct(f)) : (
      /** @type {Text} */
      ut(f, Zt())
    );
  }
  M && Mr();
  var o = null, c = /* @__PURE__ */ Ka(() => {
    var A = r();
    return (
      /** @type {V[]} */
      Yr(A) ? A : A == null ? [] : Br(A)
    );
  }), h = /* @__PURE__ */ new Map(), E = !0;
  function T(A) {
    if ((C.effect.f & 16384) === 0) {
      C.pending.delete(A);
      var D = d(c);
      C.fallback = o, lo(C, D, a, t, n), o !== null && (D.length === 0 ? (o.f & 33554432) === 0 ? Sr(o) : (o.f ^= 33554432, tr(o, null, a)) : Wt(o, () => {
        o = null;
      })), v();
    }
  }
  function S(A) {
    C.pending.delete(A), (C.effect.f & 16384) === 0 && v();
  }
  function v() {
    for (var A, D = C.effect.last; D !== null; ) {
      var be = D.prev;
      if ((D.f & 32) !== 0 && D !== o) {
        if ((D.f & 33554432) === 0) break;
        A ??= Ns(C), !A.has(D) && !ao(C, D) && ze(D);
      }
      D = be;
    }
  }
  var O = Yn(() => {
    var A = (
      /** @type {V[]} */
      d(c)
    ), D = A.length;
    let be = !1;
    if (M) {
      var rt = Sn(a) === Oi;
      rt !== (D === 0) && (a = mn(), Le(a), Ze(!1), be = !0);
    }
    for (var de = /* @__PURE__ */ new Set(), N = (
      /** @type {Batch} */
      re
    ), W = gs(), U = 0; U < D; U += 1) {
      M && tt(Y) === _r && Mt(Y) === Fn && (a = /** @type {Comment} */
      Y, be = !0, Ze(!1));
      var q = A[U], Me = n(q, U), ie = E ? null : l.get(Me);
      ie ? (ie.v && Dr(ie.v, q), ie.i && Dr(ie.i, U), W && N.unskip_effect(ie.e)) : (ie = oo(
        l,
        E ? a : Ri(),
        q,
        Me,
        U,
        i,
        t,
        r
      ), E || (ie.e.f |= 33554432, W && N.unskip_new_effect(ie.e)), l.set(Me, ie)), de.add(Me);
    }
    if (D === 0 && s && !o && (E ? o = wt(() => s(a)) : (o = wt(() => s(Ri())), o.f |= 33554432, W && N.unskip_new_effect(o))), W && o !== null && (D === 0 ? N.unskip_effect(o) : N.skip_effect(o)), D > de.size && Sa(), M && D > 0 && Le(mn()), !E) {
      if (h.set(N, de), W) {
        for (const [Ke, nt] of l)
          de.has(Ke) || N.skip_effect(nt.e);
        N.oncommit(T), N.ondiscard(S);
      } else if (T(N), N !== null && N.has_skipped_branches) {
        for (const Ke of de) {
          var Ae = l.get(Ke);
          Ae !== void 0 && N.unskip_effect(Ae.e);
        }
        D === 0 && o !== null && N.unskip_effect(o);
      }
    }
    be && Ze(!0), d(c);
  }), C = { effect: O, flags: t, items: l, pending: h, outrogroups: null, fallback: o };
  E = !1, M && (a = Y);
}
function Qt(e) {
  for (; e !== null && (e.f & 32) === 0; )
    e = e.next;
  return e;
}
function lo(e, t, r, n, i) {
  var s = (n & pa) !== 0, a = t.length, l = e.items, u = Qt(e.effect.first), f, o = null, c, h = [], E = [], T, S, v, O;
  if (s)
    for (O = 0; O < a; O += 1)
      T = t[O], S = i(T, O), v = /** @type {EachItem} */
      l.get(S).e, (v.f & 33554432) === 0 && (v.nodes?.a?.measure(), (c ??= /* @__PURE__ */ new Set()).add(v));
  for (O = 0; O < a; O += 1) {
    if (T = t[O], S = i(T, O), v = /** @type {EachItem} */
    l.get(S).e, e.outrogroups !== null)
      for (const q of e.outrogroups)
        q.pending.delete(v), q.done.delete(v);
    if ((v.f & 8192) !== 0 && (Sr(v), s && (v.nodes?.a?.unfix(), (c ??= /* @__PURE__ */ new Set()).delete(v))), (v.f & 33554432) !== 0)
      if (v.f ^= 33554432, v === u)
        tr(v, null, r);
      else {
        var C = o ? o.next : u;
        v === e.effect.last && (e.effect.last = v.prev), v.prev && (v.prev.next = v.next), v.next && (v.next.prev = v.prev), He(e, o, v), He(e, v, C), tr(v, C, r), o = v, h = [], E = [], u = Qt(o.next);
        continue;
      }
    if (v !== u) {
      if (f !== void 0 && f.has(v)) {
        if (h.length < E.length) {
          var A = E[0], D;
          o = A.prev;
          var be = h[0], rt = h[h.length - 1];
          for (D = 0; D < h.length; D += 1)
            tr(h[D], A, r);
          for (D = 0; D < E.length; D += 1)
            f.delete(E[D]);
          He(e, be.prev, rt.next), He(e, o, be), He(e, rt, A), u = A, o = rt, O -= 1, h = [], E = [];
        } else
          f.delete(v), tr(v, u, r), He(e, v.prev, v.next), He(e, v, o === null ? e.effect.first : o.next), He(e, o, v), o = v;
        continue;
      }
      for (h = [], E = []; u !== null && u !== v; )
        (f ??= /* @__PURE__ */ new Set()).add(u), E.push(u), u = Qt(u.next);
      if (u === null)
        continue;
    }
    (v.f & 33554432) === 0 && h.push(v), o = v, u = Qt(v.next);
  }
  if (e.outrogroups !== null) {
    for (const q of e.outrogroups)
      q.pending.size === 0 && (Nn(e, Br(q.done)), e.outrogroups?.delete(q));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (u !== null || f !== void 0) {
    var de = [];
    if (f !== void 0)
      for (v of f)
        (v.f & 8192) === 0 && de.push(v);
    for (; u !== null; )
      (u.f & 8192) === 0 && u !== e.fallback && de.push(u), u = Qt(u.next);
    var N = de.length;
    if (N > 0) {
      var W = (n & Si) !== 0 && a === 0 ? r : null;
      if (s) {
        for (O = 0; O < N; O += 1) {
          var U = de[O].nodes?.a;
          U?.measure(), U?.capture_size();
        }
        for (O = 0; O < N; O += 1) de[O].nodes?.a?.set_position();
        for (O = 0; O < N; O += 1) de[O].nodes?.a?.set_transform();
      }
      so(e, de, W);
    }
  }
  s && Mn(() => {
    if (c !== void 0)
      for (v of c)
        v.nodes?.a?.apply();
  });
}
function oo(e, t, r, n, i, s, a, l) {
  var u = (a & _a) !== 0 ? (a & Ea) === 0 ? /* @__PURE__ */ Hi(r, !1, !1) : Nr(r) : null, f = (a & ha) !== 0 ? Nr(i) : null;
  return {
    v: u,
    i: f,
    e: wt(() => (s(t, u ?? r, f ?? i, l), () => {
      e.delete(n);
    }))
  };
}
function tr(e, t, r) {
  if (e.nodes)
    for (var n = e.nodes.start, i = e.nodes.end, s = t && (t.f & 33554432) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : r; n !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ et(n)
      );
      if (xt(s, n), n === i)
        return;
      n = a;
    }
}
function He(e, t, r) {
  t === null ? e.effect.first = r : t.next = r, r === null ? e.effect.last = t : r.prev = t;
}
function Dn(e, t, r, n, i, s) {
  var a = (
    /** @type {any} */
    e[hn]
  );
  if (M || a !== r || a === void 0 || // for edge case of `class={undefined}`
  // custom renderers only deal in attributes, so rather than toggling individual classes
  // (which would mean editing the `class` attribute), always set the whole thing
  On) {
    var l = no(r, n, s);
    (!M || l !== Gr(e, "class")) && (l == null ? qr(e, "class") : e.className = l), e[hn] = r;
  } else if (s && i !== s)
    for (var u in s) {
      var f = !!s[u];
      (i == null || f !== !!i[u]) && Pl(
        /** @type {HTMLElement} */
        e,
        u,
        f
      );
    }
  return s;
}
function fn(e, t = {}, r, n) {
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
function Ci(e, t, r, n) {
  var i = (
    /** @type {any} */
    e[pn]
  );
  if (M || i !== t || On) {
    var s = io(t, n);
    (!M || s !== Gr(e, "style")) && (s == null ? qr(e, "style") : Bl(
      /** @type {HTMLElement} */
      e,
      s
    )), e[pn] = t;
  } else n && (Array.isArray(n) ? (fn(e, r?.[0], n[0]), fn(e, r?.[1], n[1], "important")) : fn(e, r, n));
  return n;
}
function uo(e, t) {
  t ? Ol(e, "selected") || ws(e, "selected", "") : qr(e, "selected");
}
function fo(e, t) {
  var r = e.__defaultValue, n = e.multiple, i = n ? r ?? [] : null;
  if (!(n && !Yr(i))) {
    e.selectedIndex;
    for (var s of e.options) {
      var a = jt(s);
      uo(
        s,
        n ? (
          /** @type {any[]} */
          i.includes(a)
        ) : _s(a, r)
      );
    }
  }
}
function Ds(e, t, r = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!Yr(t))
      return ba();
    for (var n of e.options)
      n.selected = t.includes(jt(n));
    return;
  }
  for (n of e.options) {
    var i = jt(n);
    if (_s(i, t)) {
      n.selected = !0;
      return;
    }
  }
  (!r || t !== void 0) && (e.selectedIndex = -1);
}
function co(e) {
  var t = new MutationObserver((r) => {
    r.every(_o) || ("__defaultValue" in e && fo(e), "__value" in e && Ds(e, e.__value));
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
      l = [].map.call(e.querySelectorAll(a), jt);
    else {
      var u = e.querySelector(a) ?? // will fall back to first non-disabled option if no option is selected
      e.querySelector("option:not([disabled])");
      l = u && jt(u);
    }
    r(l), e.__value = l, re !== null && n.add(re);
  }), qi(() => {
    var s = t();
    if (!(e === document.activeElement && n.has(
      /** @type {Batch} */
      we
    ))) {
      if (Ds(e, s, i), i && s === void 0) {
        var a = e.querySelector(":checked");
        a !== null && (s = jt(a), r(s));
      }
      e.__value = s, i = !1;
    }
  });
}
function jt(e) {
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
function Ir(e, t, r, n) {
  var i = go(e);
  if (!(M && (i[t] = Gr(e, t), t === "src" || t === "srcset" || t === "href" && qn(e) === Eo))) {
    var s = i[t];
    s !== (i[t] = r) && (r == null ? qr(e, t) : typeof r != "string" && mo(e).has(t) ? e[t] = r : M && (typeof r == "number" || typeof r == "boolean") && s === String(r) || ws(e, t, r));
  }
}
function go(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[Fi] ??= {
      [ho]: qn(e).includes("-"),
      [po]: e.namespaceURI === ma
    }
  );
}
var xi = /* @__PURE__ */ new Map();
function mo(e) {
  var t = Gr(e, "is"), r = t || qn(e), n = xi.get(r);
  if (n) return n;
  n = /* @__PURE__ */ new Set(), (!customElements || !(t || r.includes("-")) || customElements.get(t || r.toLowerCase())) && xi.set(r, n);
  for (var i, s = e, a = Element.prototype; a !== s; ) {
    i = Ca(s);
    for (var l in i)
      i[l].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      l !== "innerHTML" && l !== "textContent" && l !== "innerText" && n.add(l);
    s = Ii(s);
  }
  return n;
}
function dn(e, t) {
  return e === t || e?.[Gt] === t;
}
function wo(e = Ln(), t, r, n) {
  var i = (
    /** @type {ComponentContext} */
    De.r
  ), s = (
    /** @type {Effect} */
    H
  );
  return qi(() => {
    var a, l;
    return Ki(() => {
      a = l, l = [], vs(() => {
        dn(r(...l), e) || (t(e, ...l), a && dn(r(...a), e) && t(null, ...a));
      });
    }), () => {
      let u = s;
      for (; u !== i && u.parent !== null && u.parent.f & 33554432; )
        u = u.parent;
      const f = () => {
        l && dn(r(...l), e) && t(null, ...l);
      }, o = u.teardown;
      u.teardown = () => {
        f(), o?.();
      };
    };
  }), e;
}
function rr(e, t, r, n) {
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
  var f = /* @__PURE__ */ Vr(u), o = (
    /** @type {Effect} */
    H
  );
  return (
    /** @type {() => V} */
    (function(c, h) {
      if (arguments.length > 0) {
        const E = h ? d(f) : c;
        return L(f, E), i !== void 0 && (i = E), c;
      }
      return (o.f & 16384) !== 0 ? f.v : d(f);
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
      var u = /* @__PURE__ */ Hi(l, !1, !1);
      return r.set(a, u), u;
    };
    const i = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, l) {
          return d(r.get(l) ?? n(l, Reflect.get(a, l)));
        },
        has(a, l) {
          return l === ca ? !0 : (d(r.get(l) ?? n(l, Reflect.get(a, l))), Reflect.has(a, l));
        },
        set(a, l, u) {
          return L(r.get(l) ?? n(l, u), u), Reflect.set(a, l, u);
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
    this.#r = t.hydrate ? Ql(t.component, s) : xs(t.component, s), (!t?.props?.$$host || t.sync === !1) && zt(), this.#e = i.$$events;
    for (const a of Object.keys(this.#r))
      a === "$set" || a === "$destroy" || a === "$on" || lr(this, a, {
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
let As;
typeof HTMLElement == "function" && (As = class extends HTMLElement {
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
          const a = ms("slot");
          i !== "default" && (a.name = i), g(s, a);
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
        s in this.$$d || (this.$$d[s] = Rr(s, i.value, this.$$p_d, "toProp"));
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
        Ki(() => {
          this.$$r = !0;
          for (const i of Cr(this.$$c)) {
            if (!this.$$p_d[i]?.reflect) continue;
            this.$$d[i] = this.$$c[i];
            const s = Rr(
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
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = Rr(e, r, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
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
    return Cr(this.$$p_d).find(
      (t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e
    ) || e;
  }
});
function Rr(e, t, r, n) {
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
function Fs(e, t, r, n, i, s) {
  let a = class extends As {
    constructor() {
      super(e, r, i), this.$$p_d = t;
    }
    static get observedAttributes() {
      return Cr(t).map(
        (l) => (t[l].attribute || l).toLowerCase()
      );
    }
  };
  return Cr(t).forEach((l) => {
    lr(a.prototype, l, {
      get() {
        return this.$$c && l in this.$$c ? this.$$c[l] : this.$$d[l];
      },
      set(u) {
        u = Rr(l, u, t), this.$$d[l] = u;
        var f = this.$$c;
        if (f) {
          var o = ht(f, l)?.get;
          o ? f[l] = u : f.$set({ [l]: u });
        }
      }
    });
  }), n.forEach((l) => {
    lr(a.prototype, l, {
      get() {
        return this.$$c?.[l];
      }
    });
  }), s && (a = s(a)), e.element = /** @type {any} */
  a, a;
}
class Lt extends Error {
  status;
  retryAfterMs;
  constructor(t, r, n) {
    super(r), this.status = t, this.retryAfterMs = n;
  }
}
const Co = "nexos-unauthorized";
function xo(e, t = Date.now()) {
  if (!e) return;
  const r = e.trim();
  if (/^\d+$/.test(r)) return Number(r) * 1e3;
  const n = Date.parse(r);
  return Number.isNaN(n) ? void 0 : Math.max(0, n - t);
}
function yo(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) + (/[.!?]$/.test(e) ? "" : ".") : "";
}
const No = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;
async function ot(e, t, r) {
  if (!No.test(e) || !t.startsWith("/"))
    throw new Lt(0, "Die Adresse der Schnittstelle ist ungültig.");
  let n;
  try {
    n = await fetch(e + t, { method: "GET", credentials: "same-origin", signal: r });
  } catch (s) {
    throw r?.aborted ? s : new Lt(0, "Keine Verbindung zum Server.");
  }
  let i = null;
  try {
    i = await n.json();
  } catch {
  }
  if (!n.ok) {
    const s = n.status === 401 ? "Die Sitzung ist abgelaufen. Bitte neu anmelden." : n.status === 429 ? "Zu viele Anfragen. Die Werte werden gleich erneut geladen." : typeof i?.error == "string" && i.error ? i.error : `Fehler ${n.status}`, a = n.status === 429 ? xo(n.headers.get("Retry-After")) : void 0;
    throw new Lt(n.status, yo(s), a);
  }
  return i;
}
const Ss = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
function St(e) {
  if (e == null || !Number.isFinite(e) || e < 0) return "–";
  const t = ["B", "KiB", "MiB", "GiB", "TiB"];
  let r = e, n = 0;
  for (; r >= 1024 && n < t.length - 1; )
    r /= 1024, n++;
  return `${n === 0 ? String(Math.round(r)) : Ss.format(r)} ${t[n]}`;
}
function cn(e) {
  return e == null || !Number.isFinite(e) ? "–" : `${Ss.format(e)} %`;
}
function An(e) {
  if (!e) return "–";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
}
function ks(e) {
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
function Os(e) {
  return e.publicPort ? `${e.ip ? e.ip + ":" : ""}${e.publicPort} → ${e.privatePort}/${e.type}` : `${e.privatePort}/${e.type}`;
}
const Do = "***";
function Ao(e) {
  const t = e.indexOf("="), r = t < 0 ? e : e.slice(0, t), n = t < 0 ? "" : e.slice(t + 1);
  return { name: r, value: n, secret: n === Do };
}
function yi(e) {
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
      i = void 0, f();
    }, h));
  }, u = (h) => {
    r = !0, a(), c(), e.onstop(h);
  }, f = async () => {
    if (r || n || t.isHidden()) return;
    n = !0, s = new AbortController();
    const h = s, E = t.setTimeout(() => h.abort(), e.timeoutMs);
    let T = e.intervalMs;
    try {
      await e.request(h.signal);
    } catch (S) {
      if (r) return;
      const v = So(S);
      if (v === 401 || v === 403) {
        e.onerror(S), u(v);
        return;
      }
      v === 429 && (T = ko(S) ?? e.intervalMs), e.onerror(S);
    } finally {
      t.clearTimeout(E), n = !1, s === h && (s = null);
    }
    l(T);
  }, o = () => {
    r || (t.isHidden() ? a() : !n && i === void 0 && f());
  }, c = t.onVisibility(o);
  return f(), () => {
    r = !0, a(), s?.abort(), c();
  };
}
var vn = /* @__PURE__ */ x('<p class="muted" role="status">Lädt …</p>'), Ni = /* @__PURE__ */ x('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), $o = /* @__PURE__ */ x('<span class="badge warn">Ja, voller Zugriff auf den Server</span>'), Io = /* @__PURE__ */ x('<div class="meters"><div><div class="row"><span>Prozessor</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div> <div><div class="row"><span>Arbeitsspeicher</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div></div> <dl class="kv"><dt>Netzwerk empfangen</dt><dd> </dd> <dt>Netzwerk gesendet</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl> <p class="muted small">Wird alle 5 Sekunden aktualisiert.</p>', 1), Lo = /* @__PURE__ */ x('<p class="alert" role="alert"> </p>'), Mo = /* @__PURE__ */ x('<section class="panel"><h3>Auslastung</h3> <!></section>'), Yo = /* @__PURE__ */ x('<p class="muted">Keine Ports veröffentlicht.</p>'), Bo = /* @__PURE__ */ x('<li class="mono"> </li>'), Di = /* @__PURE__ */ x('<ul class="list"></ul>'), Po = /* @__PURE__ */ x('<p class="muted">Mit keinem Netzwerk verbunden.</p>'), Vo = /* @__PURE__ */ x('<span class="mono muted"> </span>'), zo = /* @__PURE__ */ x("<li> <!></li>"), Ho = /* @__PURE__ */ x('<p class="muted">Keine Einhängungen.</p>'), Uo = /* @__PURE__ */ x('<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td></tr>'), Go = /* @__PURE__ */ x('<div class="table-wrap"><table><thead><tr><th>Art</th><th>Quelle</th><th>Ziel im Container</th><th>Zugriff</th></tr></thead><tbody></tbody></table></div>'), qo = /* @__PURE__ */ x('<p class="muted">Keine Umgebungsvariablen gesetzt.</p>'), Ko = /* @__PURE__ */ x('<span class="badge muted">verborgen</span>'), jo = /* @__PURE__ */ x('<dt class="mono"> </dt> <dd class="mono"> <!></dd>', 1), Wo = /* @__PURE__ */ x('<dl class="kv"></dl> <p class="muted small">Werte, die der Server als geheim erkennt, werden durch *** ersetzt.</p>', 1), Zo = /* @__PURE__ */ x('<section class="panel"><h2 class="detail-title"> <span> </span></h2> <dl class="kv"><dt>Image</dt><dd> </dd> <dt>Kennung</dt><dd class="mono"> </dd> <dt>Erstellt</dt><dd> </dd> <dt>Neustart-Richtlinie</dt><dd> </dd> <dt>Netzwerkmodus</dt><dd> </dd> <dt>Privilegiert</dt><dd><!></dd></dl></section> <!> <section class="panel"><h3>Ports</h3> <!></section> <section class="panel"><h3>Netzwerke</h3> <!></section> <section class="panel"><h3>Einhängungen</h3> <!></section> <section class="panel"><h3>Grenzen</h3> <dl class="kv"><dt>Arbeitsspeicher</dt><dd> </dd> <dt>Prozessorkerne</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl></section> <section class="panel"><h3>Umgebungsvariablen</h3> <!></section>', 1), Jo = /* @__PURE__ */ x('<p class="muted small">Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>'), Xo = /* @__PURE__ */ x('<p class="muted">Das Protokoll ist leer.</p>'), Qo = /* @__PURE__ */ x('<pre class="log" tabindex="0" aria-label="Protokoll des Containers"> </pre>'), eu = /* @__PURE__ */ x("<!> <!>", 1), tu = /* @__PURE__ */ x('<div class="bar start"><button class="btn" type="button">← Zurück zur Liste</button> <button class="btn" type="button">Aktualisieren</button></div> <!> <!> <section class="panel"><div class="row"><h3>Protokoll</h3> <label class="tail">Letzte Zeilen <select><option>100</option><option>200</option><option>500</option><option>1000</option></select></label></div> <!></section>', 1);
function $s(e, t) {
  $n(t, !0);
  let r = rr(t, "apiBase"), n = rr(t, "id"), i = rr(t, "onback"), s = rr(t, "onunauthorized", 7, () => {
  }), a = /* @__PURE__ */ G(null), l = /* @__PURE__ */ G("loading"), u = /* @__PURE__ */ G(""), f = /* @__PURE__ */ G(0), o = /* @__PURE__ */ G(null), c = /* @__PURE__ */ G(""), h = /* @__PURE__ */ G(200), E = /* @__PURE__ */ G(null), T = /* @__PURE__ */ G("loading"), S = /* @__PURE__ */ G(""), v = /* @__PURE__ */ G(0), O = /* @__PURE__ */ G(void 0);
  Ht(() => {
    d(O)?.focus();
  });
  const C = (w, k) => (w instanceof Lt && w.status === 401 && s()(), w instanceof Lt ? w.message : k);
  Ht(() => {
    const w = r(), k = n();
    d(f);
    const $ = new AbortController();
    return L(l, "loading"), L(u, ""), ot(w, `/containers/${encodeURIComponent(k)}`, $.signal).then((y) => {
      L(a, y, !0), L(l, "ready");
    }).catch((y) => {
      $.signal.aborted || (L(u, C(y, "Der Container konnte nicht geladen werden."), !0), L(l, "error"));
    }), () => $.abort();
  }), Ht(() => {
    const w = r(), k = n();
    if (!(d(a)?.state === "running")) {
      L(o, null), L(c, "");
      return;
    }
    return Oo({
      intervalMs: 5e3,
      timeoutMs: 4e3,
      deps: Fo(),
      request: async (y) => {
        L(o, await ot(w, `/containers/${encodeURIComponent(k)}/stats`, y), !0), L(c, "");
      },
      onerror: (y) => {
        L(c, C(y, "Die Auslastung konnte nicht geladen werden."), !0);
      },
      onstop: () => {
      }
    });
  }), Ht(() => {
    const w = r(), k = n(), $ = d(h);
    d(v);
    const y = new AbortController();
    return L(T, "loading"), L(S, ""), ot(w, `/containers/${encodeURIComponent(k)}/logs?tail=${$}`, y.signal).then((z) => {
      L(E, z, !0), L(T, "ready");
    }).catch((z) => {
      y.signal.aborted || (L(S, C(z, "Das Protokoll konnte nicht geladen werden."), !0), L(T, "error"));
    }), () => y.abort();
  });
  const A = /* @__PURE__ */ Tr(() => d(a) ? ks(d(a).state) : null), D = /* @__PURE__ */ Tr(() => (d(a)?.env ?? []).map(Ao)), be = (w, k) => !w || w <= 0 ? "unbegrenzt" : k(w);
  var rt = {
    get apiBase() {
      return r();
    },
    set apiBase(w) {
      r(w), zt();
    },
    get id() {
      return n();
    },
    set id(w) {
      n(w), zt();
    },
    get onback() {
      return i();
    },
    set onback(w) {
      i(w), zt();
    },
    get onunauthorized() {
      return s();
    },
    set onunauthorized(w = () => {
    }) {
      s(w), zt();
    }
  }, de = tu(), N = Ue(de), W = m(N);
  wo(W, (w) => L(O, w), () => d(O));
  var U = _(W, 2);
  p(N);
  var q = _(N, 2);
  {
    var Me = (w) => {
      var k = vn();
      g(w, k);
    }, ie = (w) => {
      var k = Ni(), $ = m(k), y = R($, !0), z = _($, 2);
      p(k), te(() => b(y, d(u))), Et("click", z, () => Vt(f)), g(w, k);
    };
    ee(q, (w) => {
      d(l) === "loading" && !d(a) ? w(Me) : d(l) === "error" && w(ie, 1);
    });
  }
  var Ae = _(q, 2);
  {
    var Ke = (w) => {
      var k = Zo(), $ = Ue(k), y = m($), z = m(y), ne = _(z), ve = R(ne, !0);
      p(y);
      var pe = _(y, 2), X = _(m(pe)), ue = R(X, !0), Se = _(X, 3), ke = R(Se, !0), Ye = _(Se, 3), _e = R(Ye, !0), fe = _(Ye, 3), Ee = R(fe, !0), Te = _(fe, 3), yt = R(Te, !0), ct = _(Te, 3), Q = m(ct);
      {
        var ce = (F) => {
          var V = $o();
          g(F, V);
        }, Nt = (F) => {
          var V = xn("Nein");
          g(F, V);
        };
        ee(Q, (F) => {
          d(a).privileged ? F(ce) : F(Nt, -1);
        });
      }
      p(ct), p(pe), p($);
      var pr = _($, 2);
      {
        var Kr = (F) => {
          var V = Mo(), Oe = _(m(V), 2);
          {
            var Re = (le) => {
              var xe = Io(), ye = Ue(xe), Be = m(ye), at = m(Be), Bt = _(m(at)), Dt = R(Bt, !0);
              p(at);
              var At = _(at, 2), Xr = m(At);
              let Xn;
              p(At), p(Be);
              var Qn = _(Be, 2), Qr = m(Qn), Zs = _(m(Qr)), Js = R(Zs);
              p(Qr);
              var en = _(Qr, 2), Xs = m(en);
              let ei;
              p(en), p(Qn), p(ye);
              var ti = _(ye, 2), ri = _(m(ti)), Qs = R(ri, !0), ni = _(ri, 3), ea = R(ni, !0), ta = _(ni, 3), ra = R(ta, !0);
              p(ti), vt(2), te(
                (na, ia, sa, aa, la, oa, ua, fa, da) => {
                  b(Dt, na), Ir(At, "aria-label", ia), Xn = Ci(Xr, "", Xn, { width: sa }), b(Js, `${aa ?? ""}${la ?? ""}`), Ir(en, "aria-label", oa), ei = Ci(Xs, "", ei, { width: ua }), b(Qs, fa), b(ea, da), b(ra, d(o).pids);
                },
                [
                  () => cn(d(o).cpuPercent),
                  () => "Prozessor " + cn(d(o).cpuPercent),
                  () => yi(d(o).cpuPercent) + "%",
                  () => St(d(o).memoryBytes),
                  () => d(o).memoryLimitBytes > 0 ? " von " + St(d(o).memoryLimitBytes) : "",
                  () => "Arbeitsspeicher " + cn(d(o).memoryPercent),
                  () => yi(d(o).memoryPercent) + "%",
                  () => St(d(o).networkRxBytes),
                  () => St(d(o).networkTxBytes)
                ]
              ), g(le, xe);
            }, Ce = (le) => {
              var xe = Lo(), ye = R(xe, !0);
              te(() => b(ye, d(c))), g(le, xe);
            }, ge = (le) => {
              var xe = vn();
              g(le, xe);
            };
            ee(Oe, (le) => {
              d(o) ? le(Re) : d(c) ? le(Ce, 1) : le(ge, -1);
            });
          }
          p(V), g(F, V);
        };
        ee(pr, (F) => {
          d(a).state === "running" && F(Kr);
        });
      }
      var Yt = _(pr, 2), jr = _(m(Yt), 2);
      {
        var Is = (F) => {
          var V = Yo();
          g(F, V);
        }, Ls = (F) => {
          var V = Di();
          $e(V, 21, () => d(a).ports ?? [], gt, (Oe, Re) => {
            var Ce = Bo(), ge = R(Ce, !0);
            te((le) => b(ge, le), [() => Os(d(Re))]), g(Oe, Ce);
          }), p(V), g(F, V);
        };
        ee(jr, (F) => {
          (d(a).ports ?? []).length === 0 ? F(Is) : F(Ls, -1);
        });
      }
      p(Yt);
      var Wr = _(Yt, 2), Ms = _(m(Wr), 2);
      {
        var Ys = (F) => {
          var V = Po();
          g(F, V);
        }, Bs = (F) => {
          var V = Di();
          $e(V, 21, () => d(a).networks ?? [], gt, (Oe, Re) => {
            var Ce = zo(), ge = m(Ce, !0), le = _(ge);
            {
              var xe = (ye) => {
                var Be = Vo(), at = R(Be);
                te(() => b(at, `(${d(Re).ip ?? ""})`)), g(ye, Be);
              };
              ee(le, (ye) => {
                d(Re).ip && ye(xe);
              });
            }
            p(Ce), te(() => b(ge, d(Re).name)), g(Oe, Ce);
          }), p(V), g(F, V);
        };
        ee(Ms, (F) => {
          (d(a).networks ?? []).length === 0 ? F(Ys) : F(Bs, -1);
        });
      }
      p(Wr);
      var Zr = _(Wr, 2), Ps = _(m(Zr), 2);
      {
        var Vs = (F) => {
          var V = Ho();
          g(F, V);
        }, zs = (F) => {
          var V = Go(), Oe = m(V), Re = _(m(Oe));
          $e(Re, 21, () => d(a).mounts ?? [], gt, (Ce, ge) => {
            var le = Uo(), xe = m(le), ye = R(xe, !0), Be = _(xe), at = R(Be, !0), Bt = _(Be), Dt = R(Bt, !0), At = _(Bt), Xr = R(At, !0);
            p(le), te(() => {
              b(ye, d(ge).type), b(at, d(ge).name || d(ge).source), b(Dt, d(ge).destination), b(Xr, d(ge).rw ? "Lesen und Schreiben" : "Nur lesen");
            }), g(Ce, le);
          }), p(Re), p(Oe), p(V), g(F, V);
        };
        ee(Ps, (F) => {
          (d(a).mounts ?? []).length === 0 ? F(Vs) : F(zs, -1);
        });
      }
      p(Zr);
      var Jr = _(Zr, 2), jn = _(m(Jr), 2), Wn = _(m(jn)), Hs = R(Wn, !0), Zn = _(Wn, 3), Us = R(Zn, !0), Gs = _(Zn, 3), qs = R(Gs, !0);
      p(jn), p(Jr);
      var Jn = _(Jr, 2), Ks = _(m(Jn), 2);
      {
        var js = (F) => {
          var V = qo();
          g(F, V);
        }, Ws = (F) => {
          var V = Wo(), Oe = Ue(V);
          $e(Oe, 21, () => d(D), gt, (Re, Ce) => {
            var ge = jo(), le = Ue(ge), xe = R(le, !0), ye = _(le, 2), Be = m(ye, !0), at = _(Be);
            {
              var Bt = (Dt) => {
                var At = Ko();
                g(Dt, At);
              };
              ee(at, (Dt) => {
                d(Ce).secret && Dt(Bt);
              });
            }
            p(ye), te(() => {
              b(xe, d(Ce).name), b(Be, d(Ce).value);
            }), g(Re, ge);
          }), p(Oe), vt(2), g(F, V);
        };
        ee(Ks, (F) => {
          d(D).length === 0 ? F(js) : F(Ws, -1);
        });
      }
      p(Jn), te(
        (F, V, Oe, Re) => {
          b(z, `${d(a).name ?? ""} `), Dn(ne, 1, `badge ${d(A).tone ?? ""}`), b(ve, d(A).label), b(ue, d(a).image), b(ke, d(a).id), b(_e, F), b(Ee, d(a).restartPolicy || "keine"), b(yt, d(a).networkMode || "–"), b(Hs, V), b(Us, Oe), b(qs, Re);
        },
        [
          () => An(d(a).created),
          () => be(d(a).limits?.memoryBytes, St),
          () => be(d(a).limits?.cpus, (F) => String(F).replace(".", ",")),
          () => be(d(a).limits?.pidsLimit, String)
        ]
      ), g(w, k);
    };
    ee(Ae, (w) => {
      d(a) && d(A) && w(Ke);
    });
  }
  var nt = _(Ae, 2), je = m(nt), Fe = _(m(je), 2), it = _(m(Fe)), st = m(it);
  st.value = st.__value = 100;
  var B = _(st);
  B.value = B.__value = 200;
  var I = _(B);
  I.value = I.__value = 500;
  var J = _(I);
  J.value = J.__value = 1e3, p(it), co(it), p(Fe), p(je);
  var oe = _(je, 2);
  {
    var he = (w) => {
      var k = vn();
      g(w, k);
    }, K = (w) => {
      var k = Ni(), $ = m(k), y = R($, !0), z = _($, 2);
      p(k), te(() => b(y, d(S))), Et("click", z, () => Vt(v)), g(w, k);
    }, Z = (w) => {
      var k = eu(), $ = Ue(k);
      {
        var y = (X) => {
          var ue = Jo();
          g(X, ue);
        };
        ee($, (X) => {
          d(E).truncated && X(y);
        });
      }
      var z = _($, 2);
      {
        var ne = (X) => {
          var ue = Xo();
          g(X, ue);
        }, ve = /* @__PURE__ */ Tr(() => d(E).text.trim() === ""), pe = (X) => {
          var ue = Qo(), Se = R(ue, !0);
          te(() => b(Se, d(E).text)), g(X, ue);
        };
        ee(z, (X) => {
          d(ve) ? X(ne) : X(pe, -1);
        });
      }
      g(w, k);
    };
    ee(oe, (w) => {
      d(T) === "loading" && !d(E) ? w(he) : d(T) === "error" ? w(K, 1) : d(E) && w(Z, 2);
    });
  }
  return p(nt), Et("click", W, function(...w) {
    i()?.apply(this, w);
  }), Et("click", U, () => {
    Vt(f), Vt(v);
  }), vo(it, () => d(h), (w) => L(h, w)), g(e, de), In(rt);
}
Cs(["click"]);
Fs($s, { apiBase: {}, id: {}, onback: {}, onunauthorized: {} }, [], [], { mode: "open" });
var ru = /* @__PURE__ */ x('<p class="muted">Keine Container vorhanden.</p>'), _n = /* @__PURE__ */ x("<div> </div>"), nu = /* @__PURE__ */ x('<tr><td><button class="link" type="button"> </button></td><td class="mono"> </td><td><span> </span></td><td> </td><td class="mono"></td></tr>'), iu = /* @__PURE__ */ x('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Image</th><th>Zustand</th><th>Status</th><th>Ports</th></tr></thead><tbody></tbody></table></div>'), su = /* @__PURE__ */ x('<button type="button"> </button>'), au = /* @__PURE__ */ x('<p class="muted" role="status">Lädt …</p>'), lu = /* @__PURE__ */ x('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), ou = /* @__PURE__ */ x('<section class="cards" aria-label="Zusammenfassung"><div class="card"><span class="num"> </span><span>laufen</span></div> <div class="card"><span class="num"> </span><span>pausiert</span></div> <div class="card"><span class="num"> </span><span>beendet</span></div> <div class="card"><span class="num"> </span><span>Images</span></div></section> <section class="panel"><h3>Docker auf diesem Server</h3> <dl class="kv"><dt>Name</dt><dd> </dd> <dt>Version</dt><dd> </dd> <dt>Speichertreiber</dt><dd> </dd> <dt>Datenverzeichnis</dt><dd class="mono"> </dd> <dt>Container gesamt</dt><dd> </dd></dl></section> <section class="panel"><h3>Container</h3> <!></section>', 1), wr = /* @__PURE__ */ x('<section class="panel"><!></section>'), uu = /* @__PURE__ */ x('<p class="muted">Keine Images vorhanden.</p>'), fu = /* @__PURE__ */ x('<span class="muted">ohne Bezeichnung</span>'), du = /* @__PURE__ */ x('<span class="badge ok">In Benutzung</span>'), cu = /* @__PURE__ */ x('<span class="badge muted">Ungenutzt</span>'), vu = /* @__PURE__ */ x('<tr><td><!><div class="mono muted"> </div></td><td> </td><td> </td><td><!></td></tr>'), _u = /* @__PURE__ */ x('<div class="table-wrap"><table><thead><tr><th>Bezeichnung</th><th>Größe</th><th>Erstellt</th><th>Verwendung</th></tr></thead><tbody></tbody></table></div>'), hu = /* @__PURE__ */ x('<p class="muted">Keine Netzwerke vorhanden.</p>'), pu = /* @__PURE__ */ x('<span class="muted"> </span>'), Eu = /* @__PURE__ */ x("<div> <!></div>"), gu = /* @__PURE__ */ x('<span class="muted">keine</span>'), mu = /* @__PURE__ */ x('<tr><td> <div class="mono muted"> </div></td><td> </td><td class="mono"></td><td></td></tr>'), wu = /* @__PURE__ */ x('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Adressbereich</th><th>Container</th></tr></thead><tbody></tbody></table></div>'), bu = /* @__PURE__ */ x('<p class="muted">Keine Volumes vorhanden.</p>'), Tu = /* @__PURE__ */ x('<tr><td class="mono"> </td><td> </td><td class="mono"> </td><td> </td><td> </td></tr>'), Ru = /* @__PURE__ */ x('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Pfad auf dem Server</th><th>Größe</th><th>Erstellt</th></tr></thead><tbody></tbody></table></div>'), Cu = /* @__PURE__ */ x('<div class="bar"><div class="tabs" role="group" aria-label="Bereiche von Docker"></div> <button class="btn" type="button">Aktualisieren</button></div> <!>', 1);
function xu(e, t) {
  $n(t, !0);
  const r = (N) => {
    var W = un(), U = Ue(W);
    {
      var q = (ie) => {
        var Ae = ru();
        g(ie, Ae);
      }, Me = (ie) => {
        var Ae = iu(), Ke = m(Ae), nt = _(m(Ke));
        $e(nt, 21, () => d(c), (je) => je.idFull || je.id, (je, Fe) => {
          const it = /* @__PURE__ */ Tr(() => ks(d(Fe).state));
          var st = nu(), B = m(st), I = m(B), J = R(I, !0);
          p(B);
          var oe = _(B), he = R(oe, !0), K = _(oe), Z = m(K), w = R(Z, !0);
          p(K);
          var k = _(K), $ = R(k, !0), y = _(k);
          $e(
            y,
            21,
            () => d(Fe).ports ?? [],
            gt,
            (z, ne) => {
              var ve = _n(), pe = R(ve, !0);
              te((X) => b(pe, X), [() => Os(d(ne))]), g(z, ve);
            },
            (z) => {
              vt();
              var ne = xn("–");
              g(z, ne);
            }
          ), p(y), p(st), te(() => {
            Ir(I, "data-id", d(Fe).idFull || d(Fe).id), b(J, d(Fe).name), b(he, d(Fe).image), Dn(Z, 1, `badge ${d(it).tone ?? ""}`), b(w, d(it).label), b($, d(Fe).status);
          }), Et("click", I, () => O(d(Fe))), g(je, st);
        }), p(nt), p(Ke), p(Ae), g(ie, Ae);
      };
      ee(U, (ie) => {
        d(c).length === 0 ? ie(q) : ie(Me, -1);
      });
    }
    g(N, W);
  };
  let n = rr(t, "apiBase", 7, "/api/v1/plugins/docker");
  const i = [
    { id: "overview", label: "Übersicht" },
    { id: "containers", label: "Container" },
    { id: "images", label: "Images" },
    { id: "networks", label: "Netzwerke" },
    { id: "volumes", label: "Volumes" }
  ];
  let s = /* @__PURE__ */ G("overview"), a = /* @__PURE__ */ G(null), l = /* @__PURE__ */ G("loading"), u = /* @__PURE__ */ G(""), f = /* @__PURE__ */ G(0), o = /* @__PURE__ */ G(null), c = /* @__PURE__ */ G(We([])), h = /* @__PURE__ */ G(We([])), E = /* @__PURE__ */ G(We([])), T = /* @__PURE__ */ G(We([]));
  Ht(() => {
    const N = d(s), W = n();
    d(f);
    const U = new AbortController();
    return L(l, "loading"), L(u, ""), (async () => {
      try {
        if (N === "overview") {
          const [q, Me] = await Promise.all([
            ot(W, "/info", U.signal),
            ot(W, "/containers", U.signal)
          ]);
          L(o, q, !0), L(c, Me ?? [], !0);
        } else N === "containers" ? L(c, await ot(W, "/containers", U.signal) ?? [], !0) : N === "images" ? L(h, await ot(W, "/images", U.signal) ?? [], !0) : N === "networks" ? L(E, await ot(W, "/networks", U.signal) ?? [], !0) : L(T, await ot(W, "/volumes", U.signal) ?? [], !0);
        L(l, "ready");
      } catch (q) {
        if (U.signal.aborted) return;
        q instanceof Lt && q.status === 401 && S(), L(u, q instanceof Lt ? q.message : "Die Daten konnten nicht geladen werden.", !0), L(l, "error");
      }
    })(), () => U.abort();
  });
  function S() {
    t.$$host.dispatchEvent(new CustomEvent(Co, { bubbles: !0, composed: !0 }));
  }
  let v = /* @__PURE__ */ G(null);
  function O(N) {
    L(a, N.idFull || N.id, !0), L(v, d(a), !0);
  }
  function C() {
    L(a, null);
  }
  Ht(() => {
    if (d(a) !== null || d(v) === null || d(l) !== "ready") return;
    const N = d(v), W = t.$$host.shadowRoot, U = Array.from(W?.querySelectorAll("button[data-id]") ?? []).find((q) => q.dataset.id === N);
    U && (U.focus(), L(v, null));
  });
  var A = {
    get apiBase() {
      return n();
    },
    set apiBase(N = "/api/v1/plugins/docker") {
      n(N), zt();
    }
  }, D = un(), be = Ue(D);
  {
    var rt = (N) => {
      $s(N, {
        get apiBase() {
          return n();
        },
        get id() {
          return d(a);
        },
        onback: C,
        onunauthorized: S
      });
    }, de = (N) => {
      var W = Cu(), U = Ue(W), q = m(U);
      $e(q, 21, () => i, (B) => B.id, (B, I) => {
        var J = su();
        let oe;
        var he = R(J, !0);
        te(() => {
          oe = Dn(J, 1, "tab", null, oe, { active: d(s) === d(I).id }), Ir(J, "aria-pressed", d(s) === d(I).id), b(he, d(I).label);
        }), Et("click", J, () => L(s, d(I).id, !0)), g(B, J);
      }), p(q);
      var Me = _(q, 2);
      p(U);
      var ie = _(U, 2);
      {
        var Ae = (B) => {
          var I = au();
          g(B, I);
        }, Ke = (B) => {
          var I = lu(), J = m(I), oe = R(J, !0), he = _(J, 2);
          p(I), te(() => b(oe, d(u))), Et("click", he, () => Vt(f)), g(B, I);
        }, nt = (B) => {
          var I = ou(), J = Ue(I), oe = m(J), he = m(oe), K = R(he, !0);
          vt(), p(oe);
          var Z = _(oe, 2), w = m(Z), k = R(w, !0);
          vt(), p(Z);
          var $ = _(Z, 2), y = m($), z = R(y, !0);
          vt(), p($);
          var ne = _($, 2), ve = m(ne), pe = R(ve, !0);
          vt(), p(ne), p(J);
          var X = _(J, 2), ue = _(m(X), 2), Se = _(m(ue)), ke = R(Se, !0), Ye = _(Se, 3), _e = R(Ye, !0), fe = _(Ye, 3), Ee = R(fe, !0), Te = _(fe, 3), yt = R(Te, !0), ct = _(Te, 3), Q = R(ct, !0);
          p(ue), p(X);
          var ce = _(X, 2), Nt = _(m(ce), 2);
          r(Nt), p(ce), te(() => {
            b(K, d(o).containers.running), b(k, d(o).containers.paused), b(z, d(o).containers.stopped), b(pe, d(o).images), b(ke, d(o).name), b(_e, d(o).version), b(Ee, d(o).storageDriver), b(yt, d(o).rootDir), b(Q, d(o).containers.total);
          }), g(B, I);
        }, je = (B) => {
          var I = wr(), J = m(I);
          r(J), p(I), g(B, I);
        }, Fe = (B) => {
          var I = wr(), J = m(I);
          {
            var oe = (K) => {
              var Z = uu();
              g(K, Z);
            }, he = (K) => {
              var Z = _u(), w = m(Z), k = _(m(w));
              $e(k, 21, () => d(h), ($) => $.idFull || $.id, ($, y) => {
                var z = vu(), ne = m(z), ve = m(ne);
                {
                  var pe = (Q) => {
                    var ce = un(), Nt = Ue(ce);
                    $e(Nt, 17, () => d(y).tags ?? [], gt, (pr, Kr) => {
                      var Yt = _n(), jr = R(Yt, !0);
                      te(() => b(jr, d(Kr))), g(pr, Yt);
                    }), g(Q, ce);
                  }, X = (Q) => {
                    var ce = fu();
                    g(Q, ce);
                  };
                  ee(ve, (Q) => {
                    (d(y).tags ?? []).length > 0 ? Q(pe) : Q(X, -1);
                  });
                }
                var ue = _(ve), Se = R(ue, !0);
                p(ne);
                var ke = _(ne), Ye = R(ke, !0), _e = _(ke), fe = R(_e, !0), Ee = _(_e), Te = m(Ee);
                {
                  var yt = (Q) => {
                    var ce = du();
                    g(Q, ce);
                  }, ct = (Q) => {
                    var ce = cu();
                    g(Q, ce);
                  };
                  ee(Te, (Q) => {
                    d(y).inUse ? Q(yt) : Q(ct, -1);
                  });
                }
                p(Ee), p(z), te(
                  (Q, ce) => {
                    b(Se, d(y).id), b(Ye, Q), b(fe, ce);
                  },
                  [
                    () => St(d(y).sizeBytes),
                    () => An(d(y).created)
                  ]
                ), g($, z);
              }), p(k), p(w), p(Z), g(K, Z);
            };
            ee(J, (K) => {
              d(h).length === 0 ? K(oe) : K(he, -1);
            });
          }
          p(I), g(B, I);
        }, it = (B) => {
          var I = wr(), J = m(I);
          {
            var oe = (K) => {
              var Z = hu();
              g(K, Z);
            }, he = (K) => {
              var Z = wu(), w = m(Z), k = _(m(w));
              $e(k, 21, () => d(E), ($) => $.idFull || $.id, ($, y) => {
                var z = mu(), ne = m(z), ve = m(ne, !0), pe = _(ve), X = R(pe, !0);
                p(ne);
                var ue = _(ne), Se = R(ue, !0), ke = _(ue);
                $e(
                  ke,
                  21,
                  () => d(y).subnets ?? [],
                  gt,
                  (_e, fe) => {
                    var Ee = Eu(), Te = m(Ee, !0), yt = _(Te);
                    {
                      var ct = (Q) => {
                        var ce = pu(), Nt = R(ce);
                        te(() => b(Nt, `(Gateway ${d(fe).gateway ?? ""})`)), g(Q, ce);
                      };
                      ee(yt, (Q) => {
                        d(fe).gateway && Q(ct);
                      });
                    }
                    p(Ee), te(() => b(Te, d(fe).subnet)), g(_e, Ee);
                  },
                  (_e) => {
                    vt();
                    var fe = xn("–");
                    g(_e, fe);
                  }
                ), p(ke);
                var Ye = _(ke);
                $e(
                  Ye,
                  21,
                  () => d(y).containers ?? [],
                  gt,
                  (_e, fe) => {
                    var Ee = _n(), Te = R(Ee, !0);
                    te(() => b(Te, d(fe).name)), g(_e, Ee);
                  },
                  (_e) => {
                    var fe = gu();
                    g(_e, fe);
                  }
                ), p(Ye), p(z), te(() => {
                  b(ve, d(y).name), b(X, d(y).id), b(Se, d(y).driver);
                }), g($, z);
              }), p(k), p(w), p(Z), g(K, Z);
            };
            ee(J, (K) => {
              d(E).length === 0 ? K(oe) : K(he, -1);
            });
          }
          p(I), g(B, I);
        }, st = (B) => {
          var I = wr(), J = m(I);
          {
            var oe = (K) => {
              var Z = bu();
              g(K, Z);
            }, he = (K) => {
              var Z = Ru(), w = m(Z), k = _(m(w));
              $e(k, 21, () => d(T), ($) => $.name, ($, y) => {
                var z = Tu(), ne = m(z), ve = R(ne, !0), pe = _(ne), X = R(pe, !0), ue = _(pe), Se = R(ue, !0), ke = _(ue), Ye = R(ke, !0), _e = _(ke), fe = R(_e, !0);
                p(z), te(
                  (Ee, Te) => {
                    b(ve, d(y).name), b(X, d(y).driver), b(Se, d(y).mountpoint), b(Ye, Ee), b(fe, Te);
                  },
                  [
                    () => d(y).sizeBytes == null ? "nicht ermittelt" : St(d(y).sizeBytes),
                    () => An(d(y).created)
                  ]
                ), g($, z);
              }), p(k), p(w), p(Z), g(K, Z);
            };
            ee(J, (K) => {
              d(T).length === 0 ? K(oe) : K(he, -1);
            });
          }
          p(I), g(B, I);
        };
        ee(ie, (B) => {
          d(l) === "loading" ? B(Ae) : d(l) === "error" ? B(Ke, 1) : d(s) === "overview" && d(o) ? B(nt, 2) : d(s) === "containers" ? B(je, 3) : d(s) === "images" ? B(Fe, 4) : d(s) === "networks" ? B(it, 5) : d(s) === "volumes" && B(st, 6);
        });
      }
      Et("click", Me, () => Vt(f)), g(N, W);
    };
    ee(be, (N) => {
      d(a) ? N(rt) : N(de, -1);
    });
  }
  return g(e, D), In(A);
}
Cs(["click"]);
customElements.define("nexos-plugin-docker", Fs(xu, { apiBase: {} }, [], [], { mode: "open" }, Ul));
