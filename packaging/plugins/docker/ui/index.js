const fn = /* @__PURE__ */ Symbol("$state"), fs = /* @__PURE__ */ Symbol("component"), ml = /* @__PURE__ */ Symbol("legacy props"), ds = /* @__PURE__ */ Symbol("attributes"), Qa = /* @__PURE__ */ Symbol("class"), ei = /* @__PURE__ */ Symbol("style"), ti = /* @__PURE__ */ Symbol("text"), On = /* @__PURE__ */ Symbol("form reset");
const El = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), Gn = 3, qn = 8, wl = 1, xl = 2, vs = 4, yl = 8, kl = 16, cs = 1, _s = "[", hs = "[!", ri = "[?", ci = "]", Ir = {}, mt = /* @__PURE__ */ Symbol("uninitialized"), Tl = "http://www.w3.org/1999/xhtml", ps = !1;
function Rl() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function pa(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function Cl() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Nl() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let de = !1;
function or(e) {
  de = e;
}
let _e;
function $t(e) {
  if (e === null)
    throw pa(), Ir;
  return _e = e;
}
function ga() {
  return $t(/* @__PURE__ */ cr(_e));
}
function b(e) {
  if (de) {
    if (/* @__PURE__ */ cr(_e) !== null)
      throw pa(), Ir;
    _e = e;
  }
}
function Cr(e = 1) {
  if (de) {
    for (var t = e, r = _e; t--; )
      r = /** @type {TemplateNode} */
      /* @__PURE__ */ cr(r);
    _e = r;
  }
}
function ni(e = !0) {
  for (var t = 0, r = _e; ; ) {
    if (_r(r) === qn) {
      var a = Qr(r) ?? "";
      if (a === ci) {
        if (t === 0) return r;
        t -= 1;
      } else (a === _s || a === hs || // "[?" followed by the serialized error, for failed boundaries
      a.startsWith(ri) || // "[1", "[2", etc. for if blocks
      a[0] === "[" && !isNaN(Number(a.slice(1)))) && (t += 1);
    }
    var i = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ cr(r)
    );
    e && $i(r), r = i;
  }
}
function _i(e) {
  if (!e || _r(e) !== qn)
    throw pa(), Ir;
  return Qr(e) ?? "";
}
var Kn = Array.isArray, Al = Array.prototype.indexOf, gn = Array.prototype.includes, ba = Array.from, sa = Object.keys, Ln = Object.defineProperty, Ar = Object.getOwnPropertyDescriptor, Dl = Object.getOwnPropertyDescriptors, gs = Object.prototype, Sl = Array.prototype, hi = Object.getPrototypeOf, Mi = Object.isExtensible;
const bs = () => {
};
function Fl(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Ol() {
  var e, t, r = new Promise((a, i) => {
    e = a, t = i;
  });
  return { promise: r, resolve: e, reject: t };
}
function Il(e) {
  var t = Ne;
  if (t === null)
    return e;
  if ((t.f & 32768) === 0 && (t.f & 4) === 0)
    throw e;
  ma(e, t);
}
function ma(e, t) {
  if (e === Ir)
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
function $l(e, t, r) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Ml(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function zl() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Ll(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Pl() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Bl() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function ms() {
  throw new Error("https://svelte.dev/e/invalid_bundler_config");
}
function Vl() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Yl() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Ul() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Hl() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let pi = !1, Gl = !1, gi = !1, Tt = null;
function la(e) {
  Tt = e;
}
function bi(e, t = !1, r) {
  Tt = {
    p: Tt,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      Ne
    ),
    l: null
  };
}
function mi(e) {
  var t = (
    /** @type {ComponentContext} */
    Tt
  ), r = t.e;
  if (r !== null) {
    t.e = null;
    for (var a of r)
      Ns(a);
  }
  return e !== void 0 && (t.x = e), t.i = !0, Tt = t.p, Ei(e);
}
function Ei(e = {}) {
  return Ln(e, fs, { value: !0 }), e;
}
function Es() {
  return !0;
}
let jr = [];
function ws() {
  var e = jr;
  jr = [], Fl(e);
}
function _n(e) {
  if (jr.length === 0 && !$n) {
    var t = jr;
    queueMicrotask(() => {
      t === jr && ws();
    });
  }
  jr.push(e);
}
function ql() {
  for (; jr.length > 0; )
    ws();
}
function xs(e) {
  return e === this.v;
}
function Kl(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function ys(e) {
  return !Kl(e, this.v);
}
const jl = [];
function Wl(e, t = !1, r = !1) {
  return ea(e, /* @__PURE__ */ new Map(), "", jl, null, r);
}
function ea(e, t, r, a, i = null, s = !1) {
  if (typeof e == "object" && e !== null) {
    var l = t.get(e);
    if (l !== void 0) return l;
    if (e instanceof Map) return (
      /** @type {Snapshot<T>} */
      new Map(e)
    );
    if (e instanceof Set) return (
      /** @type {Snapshot<T>} */
      new Set(e)
    );
    if (Kn(e)) {
      var o = (
        /** @type {Snapshot<any>} */
        Array(e.length)
      );
      t.set(e, o), i !== null && t.set(i, o);
      for (var f = 0; f < e.length; f += 1) {
        var u = e[f];
        f in e && (o[f] = ea(u, t, r, a, null, s));
      }
      return o;
    }
    if (hi(e) === gs) {
      o = {}, t.set(e, o), i !== null && t.set(i, o);
      for (var d of Object.keys(e))
        o[d] = ea(
          // @ts-expect-error
          e[d],
          t,
          r,
          a,
          null,
          s
        );
      return o;
    }
    if (e instanceof Date)
      return e.getTime(), /** @type {Snapshot<T>} */
      structuredClone(e);
    if (typeof /** @type {T & { toJSON?: any } } */
    e.toJSON == "function" && !s)
      return ea(
        /** @type {T & { toJSON(): any } } */
        e.toJSON(),
        t,
        r,
        a,
        // Associate the instance with the toJSON clone
        e
      );
  }
  if (e instanceof EventTarget)
    return (
      /** @type {Snapshot<T>} */
      e
    );
  try {
    return (
      /** @type {Snapshot<T>} */
      structuredClone(e)
    );
  } catch {
    return (
      /** @type {Snapshot<T>} */
      e
    );
  }
}
let ks = null;
function Zl(e, t, r, a) {
  var i = t.map(Ea);
  {
    a(i);
    return;
  }
}
function Jl(e) {
  for (; e.merged !== null; ) e = e.merged;
  return e;
}
const Xl = -7169;
function kt(e, t) {
  e.f = e.f & Xl | t;
}
function jn(e) {
  (e.f & 512) !== 0 || e.edges === null ? kt(e, 1024) : kt(e, 4096);
}
// @__NO_SIDE_EFFECTS__
function Ea(e) {
  var t = 2050;
  return Ne !== null && (Ne.f |= 524288), {
    ctx: Tt,
    deps: null,
    dv: null,
    edges: null,
    effects: null,
    equals: xs,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      mt
    ),
    wv: 0,
    parent: Ne,
    ac: null
  };
}
const zi = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function Ge(e) {
  const t = /* @__PURE__ */ Ea(e);
  return zs(t), t;
}
// @__NO_SIDE_EFFECTS__
function Ql(e) {
  const t = /* @__PURE__ */ Ea(e);
  return t.equals = ys, t;
}
function eo(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var r = 0; r < t.length; r += 1)
      qt(
        /** @type {Effect} */
        t[r]
      );
  }
}
function wa(e) {
  var t = Ne, r = e.parent;
  if (!kr && r !== null && e.v !== mt && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & 24576) !== 0)
    return Rl(), jn(e), e.v;
  $r(r);
  try {
    return eo(e), Vs(e);
  } finally {
    $r(t);
  }
}
function Pn(e) {
  var t = (
    /** @type {Derived} */
    e
  );
  if (Di(t)) {
    var r = pt?.records, a = r?.get(t);
    a !== void 0 && _a(a.deps, a.dv) ? (r.delete(t), Hs(t, a)) : wa(t);
  }
}
function oa(e) {
  var t = (
    /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
    Wr
  ), r = t.get(e);
  if (r !== void 0 || Gt !== null && (e.f & 512) === 0 && (r = wo(e), r !== void 0))
    return r;
  var a = Vn, i = (
    /** @type {Batch} */
    pt
  ), s = (
    /** @type {Map<Value, BatchValue>} */
    Be.get(e)
  ), l = s ?? e, o = s === void 0 ? (e.f & 67108864) !== 0 : s.assigned, f = (
    /** @type {DerivedRecord | undefined} */
    i.get_record(e)
  );
  return o && !Ai((f ?? e).deps, l.wv) ? r = l : f !== void 0 && _a(f.deps, f.dv) ? r = f : s === void 0 && !o && e.dv !== null && _a(e.deps, e.dv) ? r = e : (wa(e), r = /** @type {DerivedRecord | undefined} */
  i.records?.get(e) ?? e), (e.f & 512) !== 0 ? t.set(e, r) : Gt !== null && xo(e, r, a), r;
}
function to(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & 134217728) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = bs), Si(t), ki(t));
}
function Ts(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && Yn(t);
}
function ua(e, t) {
  var r = {
    f: 0,
    v: e,
    reactions: null,
    equals: xs,
    rv: 0,
    wv: 0
  };
  return r;
}
// @__NO_SIDE_EFFECTS__
function L(e, t) {
  const r = ua(e);
  return zs(r), r;
}
// @__NO_SIDE_EFFECTS__
function Rs(e, t = !1, r = !0) {
  const a = ua(e);
  return t || (a.equals = ys), a;
}
function In(e) {
  Ee !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!er || (Ee.f & 131072) !== 0) && Es() && (Ee.f & 4325394) !== 0 && (ur === null || !ur.has(e)) && Ul();
}
function h(e, t, r = !1) {
  return In(e), Nr(e, t, r);
}
function Nr(e, t, r = !1) {
  let a = r ? Ht(t) : t;
  return fa(e, a, zn);
}
function ro(e, t) {
  return In(e), fa(e, t, zn);
}
function fa(e, t, r = null) {
  var a = e.equals(t) && (e.f & 8388608) === 0, i = Be?.get(e);
  if (!a || i !== void 0 && (i.e || !e.equals.call(i, t))) {
    var s = rr.ensure();
    (e.f & 67110914) === 2050 && wa(
      /** @type {Derived} */
      e
    ), s.capture(e, t, a, !1, r), Ne !== null && (Ne.f & 1024) !== 0 && (Ne.f & 96) === 0 && (Ut === null ? mo([e]) : Ut.push(e));
  } else kr && Cs(e);
  return t;
}
function lr(e, t = 1) {
  var r = n(e), a = t === 1 ? r++ : r--;
  return ro(e, r), a;
}
function Li(e) {
  Nr(e, e.v + 1);
}
let Fr = null, ln = null, Pe = null, Jn = null, et = null;
function ai(e) {
  et = e;
}
function da(e) {
  var t = et = {
    reverted_values: new Map(et?.reverted_values),
    derived_cache: /* @__PURE__ */ new Map(),
    parent: et
  };
  for (const [r, a] of e ?? []) t.reverted_values.set(r, a);
  return t;
}
function Cs(e) {
  for (var t = et; t !== null; t = t.parent)
    t.reverted_values.delete(e), t.derived_cache.clear();
}
let Be = null, Wr = null, pt = null, ii = null;
var $a = /* @__PURE__ */ new Set();
let $n = !1, Mn = null, zn = null;
var Pi = 0, Gr = null, Ma = 0;
let no = 1, za = null, Bi = 0;
const si = [], va = [];
function ao(e) {
  for (let t = va.length - 1; t >= 0; t--)
    e.wv >= va[t] && si[t].push(e);
}
class rr {
  id = no++;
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
  #T = !1;
  #f = !1;
  constructor() {
    ln === null ? Fr = ln = this : (ln.next = this, this.prev = ln), ln = this;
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
      var a = r.f;
      (a & 24576) === 0 && !this.#d(r) && ((a & 131168) === 0 && r.fn !== null && this.schedule(r, 4096), this.revalidate_branch(r));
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
        for (var a = l, i = !1; a.parent !== null; ) {
          a = a.parent;
          var s = a.f;
          if ((s & 96) !== 0) {
            if (a.wv === t) {
              i = !0;
              break;
            }
            a.wv = t;
          }
        }
        i || r.push(a);
      }
    return this.#n = [], r;
  }
  #v() {
    for (var t = this; t !== null; )
      t = t.#E();
  }
  /**
   * Processes this batch and returns the batch that needs to be processed next, if any
   * @returns {Batch | null}
   */
  #E() {
    if (Pe = Jn = this, this.#a.length > 0) {
      for (const P of this.#a) {
        var t = this.#t.get(P) ?? 0;
        t <= 1 ? this.#t.delete(P) : this.#t.set(P, t - 1);
      }
      this.#a.length = 0;
    }
    if (et?.derived_cache.clear(), this.started = !0, za = this.id, this.#s.size > 0) {
      for (const [P, H] of this.#s) this.#m(P, H);
      this.#s.clear();
    }
    this.activate();
    for (var r = Mn = [], a = [], i = zn = [], s = Bi + 1; this.#n.length > 0; ) {
      Pi++ > 1e3 && (this.#_(), lo());
      var l = ++Bi, o = this.#h(l);
      si.push(o), va.push(l);
      try {
        for (let P = 0; P < o.length; P++) {
          var f = o[P];
          (f.f & 16384) === 0 && this.#g(f, r, a, l);
        }
      } catch (P) {
        const H = this.#c();
        if (H)
          this.#o(a), this.#o(r), this.#o(this.#n), this.#o(i);
        else {
          for (const V of this.#n)
            kt(V, 1024);
          for (const V of i)
            kt(V, 1024);
        }
        this.#n = [];
        for (const V of o)
          li(V, 0);
        throw H || this.discard(), P;
      } finally {
        si.pop(), va.pop();
      }
      if (this.#n.length > 0) {
        for (const P of a) this.#n.push(P);
        for (const P of r) this.#n.push(P);
        a.length = 0, r.length = 0;
      }
    }
    if (Pe = null, i.length > 0) {
      var u = rr.ensure();
      for (const P of i)
        (P.f & 1024) === 0 && u.schedule(P, 4096);
    }
    if (Mn = null, zn = null, this.merge_requests.size > 0) {
      const P = Array.from(this.merge_requests, Jl).filter((H) => H !== this && H.linked && !H.is_fork).sort((H, V) => H.id - V.id);
      if (this.merge_requests.clear(), P.length > 0) {
        this.#o(a), this.#o(r);
        for (var d = this, g = P.length; g--; ) {
          var A = P[g];
          A !== d && (A.#x(d), d = A);
        }
        return d;
      }
    }
    if (this.#c()) {
      this.#o(a), this.#o(r);
      for (const P of this.#l)
        li(P, s);
      return i.length > 0 ? (
        /** @type {Batch} */
        /** @type {unknown} */
        Pe
      ) : null;
    }
    const F = this.#w();
    if (F)
      return this.#o(a), this.#o(r), F.#x(this), F;
    this.#k(!0), this.#y(this.#e);
    var O = Xn, te = dn;
    try {
      Xn = !0;
      var y = Vi(a);
      Vi(r, y);
    } finally {
      Xn = O, dn = te;
    }
    this.#i?.resolve();
    var X = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      Pe
    );
    if (this.#t.size === 0 && (this.#n.length === 0 || X !== null) && this.#_(), X !== null && et !== null)
      for (const [P, H] of et.reverted_values)
        X.previous.get(P)?.wv !== H.wv && et.reverted_values.delete(P);
    return X;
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
  #g(t, r, a, i) {
    t.wv = i - 1;
    for (var s = t.first; s !== null; ) {
      var l = s.f, o = (l & 96) !== 0, f = o && s.wv < i, u = f || (l & 139264) !== 0 || this.#d(s);
      if (!u && s.fn !== null) {
        o ? (l & 64) !== 0 && (s.wv = i - 1) : (l & 4) !== 0 ? r.push(s) : Di(s) && Yn(s);
        var d = s.first;
        if (d !== null) {
          s = d;
          continue;
        }
      }
      for (; s !== null; ) {
        var g = s.next;
        if (g !== null) {
          s = g;
          break;
        }
        s = s.parent;
      }
    }
  }
  #w() {
    for (var t = this.prev; t !== null; t = t.prev)
      if (!t.is_fork && this.#R(t)) return t;
    return null;
  }
  /** @param {Batch} batch */
  #R(t) {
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
    for (const a of t.merge_requests) this.merge_requests.add(a);
    t.merge_requests.clear();
    for (const [a, i] of t.current) {
      if (!this.previous.has(a)) {
        const s = t.previous.get(a);
        s && this.previous.set(a, s);
      }
      this.current.set(a, i);
    }
    for (const [a, i] of t.async_deriveds) {
      const s = this.async_deriveds.get(a);
      s && s !== i && i.promise.then(s.resolve, s.reject), this.async_deriveds.set(a, i);
    }
    for (const [a, i] of t.records ?? [])
      (a.f & 16) === 0 && (this.records?.get(a), (this.records ??= /* @__PURE__ */ new Map()).set(a, i), t.records?.delete(a));
    if (t.async_deriveds.clear(), t.#t.size > 0) {
      for (const [a, i] of t.#t)
        this.#t.set(a, (this.#t.get(a) ?? 0) + i);
      t.#t.clear();
    }
    if (t.#a.length > 0) {
      for (const a of t.#a)
        this.#a.push(a);
      t.#a.length = 0;
    }
    if (t.#s.size > 0) {
      for (const [a, i] of t.#s)
        this.#b(a, i);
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
  #b(t, r) {
    (r === 2048 || this.#s.get(t) !== 2048) && this.#s.set(t, r);
  }
  /**
   * @param {Effect[]} effects
   */
  #o(t) {
    for (var r = 0; r < t.length; r += 1) {
      var a = t[r], i = a.f & 6144;
      i !== 0 && (this.#b(a, a.dv === null ? 4096 : i), kt(a, 1024));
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
  capture(t, r, a, i = !1, s = null) {
    var l = this.previous.get(t), o = uo(this, t);
    l === void 0 && (l = o?.previous.get(t), l === void 0 && (t.v !== mt || (t.f & 4194306) === 0) && (l = {
      v: t.v,
      wv: t.wv,
      e: (t.f & 8388608) !== 0,
      assigned: (t.f & 67108864) !== 0
    }), l !== void 0 && this.previous.set(t, l)), kr ? Cs(t) : l !== void 0 && (et?.reverted_values.set(t, l), et?.derived_cache.clear());
    var f = {
      v: r,
      wv: a ? t.wv : Ni(),
      e: i,
      // a write to a derived is an assignment
      assigned: (t.f & 2) !== 0,
      async: (t.f & 4194304) !== 0
    };
    this.current.set(t, f), Xn && (dn ??= /* @__PURE__ */ new Set()).add(t), Be?.set(t, f), a && Ci(), Wr?.delete(
      /** @type {Derived} */
      t
    ), !this.is_fork && o !== null && o.previous.set(t, f), !this.is_fork && !a && o === null && fo(t, f), a || (Gr = null, Ma = 0, this.mark(t, 2048, s), Gr = null);
  }
  deactivate() {
    Pe = Jn = Be = Wr = pt = null;
  }
  flush() {
    var t = da(this.previous);
    try {
      if (this.#v(), $a.size > 0)
        for (const r of $a)
          $a.delete(r), r.linked && !r.#f && r.#v();
    } finally {
      Pi = 0, ii = null, Mn = null, zn = null, et = t.parent, this.deactivate();
    }
  }
  discard() {
    this.#y(this.#r);
    for (const t of this.async_deriveds.values())
      t.reject(zi);
    this.#_(), this.#i?.resolve();
  }
  #C() {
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
      Dr?.size ? Dr : null
    );
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    (this.#r ??= /* @__PURE__ */ new Map()).set(
      t,
      Dr?.size ? Dr : null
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
  #y(t) {
    t === null || t.size === 0 || (ka(() => {
      for (const [a, i] of t) {
        if (i === null) {
          a(this);
          continue;
        }
        var r = da();
        for (const [s, l] of i)
          r.reverted_values.has(s) && r.reverted_values.set(s, l);
        try {
          a(this);
        } finally {
          et = r.parent;
        }
      }
    }), t.clear());
  }
  settled() {
    return (this.#i ??= Ol()).promise;
  }
  static ensure() {
    if (Pe === null) {
      const t = Pe = new rr();
      Jn === null && !$n && _n(() => {
        t.started || t.flush();
      });
    }
    return Pe;
  }
  /**
   * Make this the current batch, and its view of the world the active one
   */
  activate() {
    Pe = this, pt = this, za !== this.id && (za = null);
    {
      Be = Wr = null;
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
    for (var r = this.records?.get(t), a = this.folded.length; r === void 0 && a--; )
      r = this.folded[a].records?.get(t);
    return r;
  }
  /**
   * @param {Value} signal
   * @param {number} status should be DIRTY or MAYBE_DIRTY
   * @param {Effect[] | null} [updated_during_traversal]
   * @returns {void}
   */
  mark(t, r, a = null) {
    var i = t.reactions;
    if (i !== null) {
      var s = i.length;
      if (Ma += s, Ma > 1e5 && Gr === null && (Gr = /* @__PURE__ */ new Set()), Gr !== null) {
        if (Gr.has(t)) return;
        Gr.add(t);
      }
      for (var l = 0; l < s; l++) {
        var o = i[l], f = o.f, u = (f & 2048) === 0;
        if ((f & 2) !== 0) {
          u && kt(o, r);
          var d = (
            /** @type {Derived} */
            o
          );
          Wr?.delete(d), this.mark(d, 4096, a);
        } else if (u) {
          var g = (
            /** @type {Effect} */
            o
          );
          (f & 16) !== 0 && wr !== null && (kt(g, r), wr.add(g)), a !== null ? (kt(g, r), a.push(g)) : this.schedule(g, r);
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
    if (ii = t, Jn === this || !this.started && !this.is_fork && t === Ee) {
      this.#m(t, r);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && pt === null) {
      this.#m(t, r);
      return;
    }
    (t.f & 2097152) === 0 && (r = 4096), this.#b(t, r);
  }
  /**
   * @param {Effect} effect
   * @param {number} status
   */
  #m(t, r) {
    (t.f & 2048) === 0 && kt(t, r), this.#n.push(t);
  }
  /** @param {boolean} commit whether the effects' runs become global state */
  #k(t = !1) {
    var r = this.records;
    if (r !== null) {
      this.records = null;
      for (const [i, s] of r)
        if ((i.f & 16386) === 0) {
          var a = (i.f & 4194304) !== 0 && Gi(s) && !Gi(i);
          if (t && !a && (Hs(i, s), (i.f & 4194304) !== 0))
            for (let l = Fr; l !== null; l = l.next)
              l !== this && !l.records?.has(i) && l.async_deriveds.get(
                /** @type {Effect} */
                i
              )?.reject(zi);
          Co(i);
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
      t === null ? Fr = r : t.next = r, r === null ? ln = t : r.prev = t, this.linked = !1, this.#k();
    }
  }
}
let io = null;
function Ft(e) {
  return so(e);
}
function so(e) {
  var t = $n, r = pt !== Pe ? pt : null;
  $n = !0;
  try {
    for (var a; ; ) {
      if (ql(), Pe === null)
        return (
          /** @type {T} */
          a
        );
      Pe.flush();
    }
  } finally {
    $n = t, pt = r;
  }
}
function lo() {
  try {
    Pl();
  } catch (e) {
    ma(e, ii);
  }
}
var Xn = !1, dn = null;
let wr = null, Dr = null;
function oo(e) {
  if ((e.f & 32772) !== 4) return !1;
  for (var t = e.b; t !== null; t = t.parent)
    if (t.is_pending)
      return t.defer_effect(e), !0;
  return !1;
}
function Vi(e, t = null) {
  var r = e.length;
  if (r === 0) return t;
  for (var a = 0; a < r; ) {
    var i = e[a++];
    if ((i.f & 24576) === 0 && // don't run if already marked for destruction in the next batch
    // (this can happen if an effect writes a value which e.g. makes an if block falsy)
    !Pe?.is_skipped(i) && !oo(i) && Di(i)) {
      wr = /* @__PURE__ */ new Set();
      var s = Bn;
      if (Yn(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && Ti(i), wr?.size > 0) {
        var l = et;
        t !== null && da(t);
        var o = Dr;
        Dr = new Map(t);
        try {
          for (const u of wr) {
            if ((u.f & 24576) !== 0 || Pe?.is_skipped(u)) continue;
            const d = [u];
            let g = u.parent;
            for (; g !== null; )
              wr.has(g) && (wr.delete(g), d.push(g)), g = g.parent;
            for (let A = d.length - 1; A >= 0; A--) {
              const F = d[A];
              (F.f & 24576) !== 0 || Pe?.is_skipped(F) || Yn(F);
            }
          }
        } finally {
          Dr = o, wr?.clear(), et = l;
        }
      }
      if (Bn !== s && Pe !== null && dn !== null)
        for (const u of dn) {
          var f = Pe.current.get(u);
          f !== void 0 && f.wv > s && (t ??= /* @__PURE__ */ new Map()).set(u, f);
        }
    }
    dn?.clear();
  }
  return wr = null, t;
}
function uo(e, t) {
  for (var r = e.next; r !== null && (r.is_fork || !r.current.has(t)); )
    r = r.next;
  return r;
}
function fo(e, t) {
  Ci(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | 8388608 : e.f & -8388609, (e.f & 2) !== 0 && (e.f |= 67108864, jn(
    /** @type {Derived} */
    e
  ));
}
function li(e, t) {
  if (!(t !== 0 && (e.f & 32) !== 0 && e.wv < t)) {
    kt(e, 1024);
    for (var r = e.first; r !== null; )
      li(r, t), r = r.next;
  }
}
function vo(e) {
  Ne === null && (Ee === null && Ll(), zl()), kr && Ml();
}
function co(e, t) {
  var r = t.last;
  r === null ? t.last = t.first = e : (r.next = e, e.prev = r, t.last = e);
}
function yr(e, t) {
  var r = Ne;
  r !== null && (r.f & 8192) !== 0 && (e |= 8192);
  var a = {
    ctx: Tt,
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
    r: ks
  }, i = a;
  if ((e & 4) !== 0)
    Mn !== null ? Mn.push(a) : rr.ensure().schedule(a, 2048);
  else if (t !== null) {
    try {
      Yn(a);
    } catch (l) {
      throw qt(a), l;
    }
    i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && // either `null`, or a singular child
    (i.f & 524288) === 0 && (i = i.first, (e & 16) !== 0 && (e & 65536) !== 0 && i !== null && (i.f |= 65536));
  }
  if (i !== null && (i.parent = r, r !== null && co(i, r), Ee !== null && (Ee.f & 2) !== 0 && (e & 64) === 0)) {
    var s = (
      /** @type {Derived} */
      Ee
    );
    (s.effects ??= []).push(i);
  }
  return a;
}
function _o() {
  return Ee !== null && !er;
}
function wi(e) {
  const t = yr(8, null);
  return kt(t, 1024), t.teardown = e, t;
}
function Sr(e) {
  vo();
  var t = (
    /** @type {Effect} */
    Ne.f
  ), r = !Ee && (t & 32) !== 0 && Tt !== null && !Tt.i;
  if (r) {
    var a = (
      /** @type {ComponentContext} */
      Tt
    );
    (a.e ??= []).push(e);
  } else
    return Ns(e);
}
function Ns(e) {
  return yr(4, e);
}
function ho(e) {
  rr.ensure();
  const t = yr(524352, e);
  return () => {
    qt(t);
  };
}
function po(e) {
  rr.ensure();
  const t = yr(524352, e);
  return (r = {}) => new Promise((a) => {
    r.outro ? hn(t, () => {
      qt(t), a(void 0);
    }) : (qt(t), a(void 0));
  });
}
function xi(e) {
  return yr(4, e);
}
function xa(e, t = 0) {
  return yr(8 | t, e);
}
function R(e, t = [], r = [], a = []) {
  Zl(a, t, r, (i) => {
    yr(8, () => {
      e(...i.map(n));
    });
  });
}
function yi(e, t = 0) {
  var r = yr(16 | t, e);
  return r;
}
function Or(e) {
  return yr(524320, e);
}
function As(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const r = kr, a = ya, i = et, s = Ee;
    Ui(!0), dr(null);
    try {
      t.call(null);
    } catch (l) {
      ma(l, e.parent);
    } finally {
      Ui(r, a), ai(i), dr(s);
    }
  }
}
function ki(e, t = !1) {
  var r = e.first;
  for (e.first = e.last = null; r !== null; ) {
    var a = r.next;
    (r.f & 64) !== 0 ? Ds(r) : qt(r, t), r = a;
  }
}
function go(e) {
  for (var t = e.first; t !== null; ) {
    var r = t.next;
    (t.f & 64) !== 0 ? (Ti(t), Ds(t)) : (t.f & 32) === 0 && qt(t), t = r;
  }
}
function Ds(e) {
  e.parent = e.prev = e.next = null, ao(e);
}
function qt(e, t = !0) {
  var r = !1;
  (t || (e.f & 262144) !== 0) && e.nodes !== null && e.nodes.end !== null && (bo(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), r = !0), e.f |= 33554432, ki(e, t && !r), Si(e);
  var a = e.nodes && e.nodes.t;
  if (a !== null)
    for (const s of a)
      s.stop();
  As(e), e.f ^= 33554432, e.f |= 16384;
  var i = e.parent;
  i !== null && i.first !== null && Ti(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function bo(e, t) {
  for (; e !== null; ) {
    var r = e === t ? null : /* @__PURE__ */ cr(e);
    $i(
      /** @type {ChildNode} */
      e
    ), e = r;
  }
}
function Ti(e) {
  var t = e.parent, r = e.prev, a = e.next;
  r !== null && (r.next = a), a !== null && (a.prev = r), t !== null && (t.first === e && (t.first = a), t.last === e && (t.last = r));
}
function hn(e, t, r = !0) {
  var a = [];
  e.f |= 256, Ss(e, a, !0);
  var i = () => {
    r && qt(e), t && t();
  }, s = a.length;
  if (s > 0) {
    var l = et, o = () => {
      if (!--s) {
        var u = et;
        try {
          l && (l.derived_cache.clear(), ai(l)), i();
        } finally {
          l && ai(u);
        }
      }
    };
    for (var f of a)
      f.out(o);
  } else
    i();
}
function Ss(e, t, r) {
  if ((e.f & 8192) === 0) {
    e.f ^= 8192;
    var a = e.nodes && e.nodes.t;
    if (a !== null)
      for (const o of a)
        (o.is_global || r) && t.push(o);
    for (var i = e.first; i !== null; ) {
      var s = i.next;
      if ((i.f & 64) === 0) {
        var l = (i.f & 65536) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (i.f & 32) !== 0 && (e.f & 16) !== 0;
        Ss(i, t, l ? r : !1);
      }
      i = s;
    }
  }
}
function ca(e) {
  e.f &= -257, Fs(e, !0);
}
function Fs(e, t) {
  if ((e.f & 256) === 0 && (e.f & 8192) !== 0) {
    e.f ^= 8192;
    var r = pi;
    ((e.f & 1024) === 0 || r) && rr.ensure().schedule(e, 4096);
    for (var a = e.first; a !== null; ) {
      var i = a.next, s = (a.f & 65536) !== 0 || (a.f & 32) !== 0;
      Fs(a, s ? t : !1), a = i;
    }
    var l = e.nodes && e.nodes.t;
    if (l !== null)
      for (const o of l)
        (o.is_global || t) && o.in();
  }
}
function Os(e, t) {
  if (e.nodes)
    for (var r = e.nodes.start, a = e.nodes.end; r !== null; ) {
      var i = r === a ? null : /* @__PURE__ */ cr(r);
      vr(t, r), r = i;
    }
}
let Yi = !1;
function Is() {
  Yi || (Yi = !0, al(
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
            t[On]?.();
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function $s(e) {
  var t = Ee, r = Ne;
  dr(null), $r(null);
  try {
    return e();
  } finally {
    dr(t), $r(r);
  }
}
function Ri(e, t, r, a = r) {
  e.addEventListener(t, () => $s(r));
  const i = (
    /** @type {any} */
    e[On]
  );
  i ? e[On] = () => {
    i(), a(!0);
  } : e[On] = () => a(!0), Is();
}
let kr = !1, ya = 0;
function Ui(e, t = Bn) {
  kr = e, ya = t;
}
let Ms = { v: void 0, wv: 0, e: !1, assigned: !1 }, Ee = null, er = !1;
function dr(e) {
  Ee = e;
}
let Ne = null;
function $r(e) {
  Ne = e;
}
let ur = null;
function zs(e) {
  Ee !== null && ((Ee.f & 2097152) !== 0 || (Ee.f & 2) !== 0) && (ur ??= /* @__PURE__ */ new Set()).add(e);
}
let tt = null, It = 0, vn = null, Ut = null;
function mo(e) {
  Ut = e;
}
let Bn = 1, Zr = 0, Jr = Zr;
function Hi(e) {
  Jr = e;
}
let fr = 0, Gt = null, Vn = 0;
function Ci() {
  fr !== 0 && (Gt?.clear(), Vn++);
}
function Eo() {
  fr = 0, Gt = null;
}
function wo(e) {
  if (Gt !== null) {
    var t = Gt.get(e);
    if (t && t.entry.wv === t.wv) return t.entry;
  }
}
function xo(e, t, r) {
  Gt !== null && r === Vn && Gt.set(e, { entry: t, wv: t.wv });
}
function Ni(e = !1) {
  return e || Ci(), ++Bn;
}
function Ls(e) {
  return Be === null ? (Pn(e), e.wv) : (e.f & 2) !== 0 ? oa(
    /** @type {Derived} */
    e
  ).wv : (Be.get(e) ?? e).wv;
}
function _a(e, t) {
  if (e !== null) {
    fr !== 0 && Be !== null && (fr += t.length, fr > 1e5 && (Gt ??= /* @__PURE__ */ new Map()));
    for (var r = 0; r < t.length; r++)
      if (Ls(e[r]) !== t[r]) return !1;
  }
  return !0;
}
function Ai(e, t, r = null) {
  if (e !== null)
    for (var a = 0; a < e.length; a++) {
      var i = e[a];
      if ((i.f & 2) === 0) {
        if (Ls(i) > t) return !0;
        continue;
      }
      var s = (
        /** @type {Derived} */
        i
      );
      if (Be === null ? Pn(
        /** @type {Derived} */
        i
      ) : s = oa(
        /** @type {Derived} */
        i
      ), s.wv > t) {
        var l = s === i ? (i.f & 67108864) !== 0 : !("dv" in s);
        if (l) return !0;
        if (r === null)
          r = /* @__PURE__ */ new Set();
        else if (r.has(s))
          continue;
        if (Ai(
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
function Ps(e) {
  return (e.f & 4194320) !== 0 && pt?.get_record(e) || e;
}
function Di(e) {
  var t = e.f;
  if ((t & 6144) === 0)
    return !1;
  if ((t & 67108864) !== 0) {
    if (Ai(e.deps, e.wv)) return !0;
  } else {
    if ((t & 2048) !== 0)
      return !0;
    var r = Ps(e), a = r.deps, i = r.dv;
    if (i === null) return !0;
    if (Be === null) {
      var s = fr !== 0, l = Vn;
      if (s && (fr += i.length, fr > 1e5 && (Gt ??= /* @__PURE__ */ new Map(), (t & 512) === 0 && Gt.get(
        /** @type {Derived} */
        e
      ) === null)))
        return !1;
      for (var o = 0, f = i.length; o < f; o++) {
        var u = (
          /** @type {Value[]} */
          a[o]
        );
        if (Pn(u), u.wv !== i[o]) return !0;
      }
      s && (t & 514) === 2 && l === Vn && Gt?.set(
        /** @type {Derived} */
        e,
        null
      );
    } else if (!_a(a, i))
      return !0;
  }
  return (t & 512) !== 0 && kt(e, 1024), !1;
}
function Bs(e, t, r) {
  var a = e.reactions;
  if (a !== null && !(ur !== null && ur.has(e)))
    for (var i = r === void 0 ? 2048 : 4096, s = 0; s < a.length; s++) {
      var l = a[s];
      if ((l.f & 2) !== 0) {
        var o = (
          /** @type {Derived} */
          l
        );
        if (r ??= /* @__PURE__ */ new Set(), r.has(o)) continue;
        r.add(o), Bs(o, t, r);
      } else t === l && rr.ensure().schedule(t, i);
    }
}
let un = null;
function Gi({ deps: e, dv: t }) {
  return t === null || t.some((r, a) => (
    /** @type {Value[]} */
    e[a].wv !== r
  ));
}
function yo(e) {
  return (e & 4194304) === 0 && (e & 32784) !== 32784 ? !1 : pt !== null && pt === Pe;
}
function Vs(e) {
  var t = tt, r = It, a = vn, i = Ut, s = Ee, l = ur, o = Tt, f = er, u = Jr, d = e.f;
  tt = /** @type {null | Value[]} */
  null, It = 0, vn = null, Ut = null, Ee = (d & 96) === 0 ? e : null, ur = null, la(e.ctx), er = !1, Jr = ++Zr;
  var g = un;
  un = null;
  try {
    e.f |= 2097152;
    var A = (
      /** @type {Function} */
      e.fn
    ), F = A();
    if (e.f |= 32768, qi(e, d, F, !1), Es() && Ut !== null && !er && // bail out if the effect didn't read anything
    (tt !== null || It > 0) && (e.f & 6146) === 0)
      for (var O = 0; O < /** @type {Source[]} */
      Ut.length; O++)
        Bs(
          Ut[O],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if (Zr++, s.deps !== null)
        for (let y = 0; y < r; y += 1)
          s.deps[y].rv = Zr;
      if (t !== null)
        for (const y of t)
          y.rv = Zr;
      Ut !== null && (i === null ? i = Ut : i.push(.../** @type {Source[]} */
      Ut));
    }
    return F;
  } catch (y) {
    var te = y;
    try {
      te = Il(y);
    } finally {
      qi(e, d, te, te === y);
    }
    return te;
  } finally {
    un?.signal, e.f ^= 2097152, tt = t, It = r, vn = a, Ut = i, Ee = s, ur = l, la(o), er = f, Jr = u, un = g;
  }
}
function qi(e, t, r, a) {
  var i = e.deps, s = It + (tt === null ? 0 : tt.length), l = e.dv;
  if ((e.f & 16384) === 0) {
    if ((t & 2) !== 0 && kr) {
      for (var o = 0, f = 0; f < s; f++) {
        var u = f < It ? (
          /** @type {Value[]} */
          i[f]
        ) : (
          /** @type {Value[]} */
          tt[f - It]
        );
        o = Math.max(o, Ws(u));
      }
      Ms = {
        v: r,
        wv: o,
        e: a,
        assigned: (t & 67108864) !== 0
      };
      return;
    }
    if ((t & 2) !== 0 && Be === null && Fr !== null && Fr.next !== null && Us(
      /** @type {Derived} */
      e,
      t
    ), tt === null && Be === null && l !== null && s === i?.length && e.edges === i && (t & 4194320) === 0) {
      for (var d = 0; d < s; d++) l[d] = i[d].wv;
      l.length !== s && (l.length = s), (t & 2) !== 0 && Ys(
        /** @type {Derived} */
        e,
        r,
        a
      );
      return;
    }
    ko(e, t, s, r, a);
  }
}
function Ys(e, t, r) {
  var a = e.f & -67108865;
  (r || (a & 8388608) !== 0 || !e.equals(t)) && (e.v = t, e.wv = Ni(!0), a = r ? a | 8388608 : a & -8388609), e.f = a, jn(e);
}
function ko(e, t, r, a, i) {
  var s = yo(t);
  if (Be !== null && (t & 2) !== 0) {
    var l = Be.get(
      /** @type {Derived} */
      e
    );
    l !== void 0 && l.wv !== /** @type {Derived} */
    e.wv && (s = !0);
  }
  var o = e.deps, f = o;
  (tt !== null || It !== o?.length) && (f = It === 0 ? tt : (
    /** @type {Value[]} */
    o.slice(0, It).concat(tt ?? [])
  ));
  for (var u = !s && Be === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
    var g = (
      /** @type {Value[]} */
      f[d]
    );
    u[d] = To(g), Be !== null && (t & 2) !== 0 && (u[d] !== g.wv || (g.f & 1026) === 2) && (s = !0);
  }
  u.length !== r && (u.length = r), !s && Be !== null && (t & 2) !== 0 && Us(
    /** @type {Derived} */
    e,
    t
  );
  var A = s || Gs(e), F = _o() && (e.f & 512) !== 0, O = e.edges;
  if (s && O !== null) {
    if (tt !== null) {
      e.edges = O = O.slice();
      for (g of tt)
        gn.call(O, g) || (O.push(g), F && (g.reactions ??= []).push(e));
    }
  } else if (!A && O === o) {
    if (O !== null)
      for (d = It; d < O.length; d++) ha(e, O[d]);
    if (F && tt !== null)
      for (g of tt) (g.reactions ??= []).push(e);
    e.edges = f;
  } else {
    var te = new Set(f);
    if (A)
      for (var y = Fr; y !== null; y = y.next)
        for (g of y.records?.get(e)?.deps ?? []) te.add(g);
    var X = A ? Array.from(te) : f;
    for (g of O ?? [])
      te.delete(g) || ha(e, g);
    if (F)
      for (g of te) (g.reactions ??= []).push(e);
    e.edges = X;
  }
  if (s) {
    var P = (
      /** @type {Batch} */
      pt
    );
    (P.records ??= /* @__PURE__ */ new Map()).set(
      e,
      (t & 2) !== 0 ? {
        deps: f,
        dv: u,
        v: a,
        e: i,
        wv: Ro(
          /** @type {Derived} */
          e,
          P,
          a,
          i
        ),
        ac: un
      } : { deps: f, dv: u, ac: un }
    );
  } else
    e.deps = f, e.dv = u, (t & 2) !== 0 && (Ys(
      /** @type {Derived} */
      e,
      a,
      i
    ), pt?.records?.delete(e));
}
function Us(e, t) {
  var r = e.dv;
  if (
    // no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
    !(r === null || r.length === 0 || // an assigned value isn't a run, see `get_view`
    (t & 67108864) !== 0)
  )
    for (var a, i = Fr; i !== null; i = i.next)
      i !== pt && !i.records?.has(e) && (a ??= {
        deps: e.deps,
        dv: r.slice(),
        v: e.v,
        wv: e.wv,
        e: (t & 8388608) !== 0
      }, (i.records ??= /* @__PURE__ */ new Map()).set(e, a));
}
function To(e) {
  if (Be === null) return e.wv;
  if ((e.f & 2) !== 0) {
    var t = (
      /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
      Wr
    ), r = t.get(
      /** @type {Derived} */
      e
    );
    return r !== void 0 ? r.wv : vn?.get(
      /** @type {Derived} */
      e
    ) ?? -1;
  }
  return (Be.get(e) ?? e).wv;
}
function Ro(e, t, r, a) {
  if (!a) {
    var i = (
      /** @type {DerivedRecord | undefined} */
      t.get_record(e)
    );
    if (i !== void 0 && !i.e && e.equals.call(i, r))
      return i.wv;
    if ((e.f & 8388608) === 0 && e.equals(r)) return e.wv;
  }
  return Ni(!0);
}
function Hs(e, t) {
  if (e.deps = t.deps, e.dv = (e.f & 2) !== 0 ? t.dv.slice() : t.dv, (e.f & 2) !== 0) {
    var r = (
      /** @type {Derived} */
      e
    );
    r.v = t.v, r.wv = /** @type {number} */
    t.wv, r.f = (t.e ? r.f | 8388608 : r.f & -8388609) & -67108865, jn(r);
  }
  e.ac = t.ac ?? null, t.ac = null;
}
function Gs(e) {
  for (var t = Fr; t !== null; t = t.next)
    if (t.records?.has(e)) return !0;
  return !1;
}
function Co(e) {
  var t = e.edges, r = e.deps;
  if (!(t === r || Gs(e))) {
    for (
      var a of
      /** @type {Value[]} */
      t
    )
      (r === null || !gn.call(r, a)) && ha(e, a);
    e.edges = r;
  }
}
function qs(e, t) {
  var r = e.reactions ??= [];
  gn.call(r, t) || r.push(t);
}
function ha(e, t) {
  let r = t.reactions;
  if (r !== null) {
    var a = Al.call(r, e);
    if (a !== -1) {
      var i = r.length - 1;
      i === 0 ? r = t.reactions = null : (r[a] = r[i], r.pop());
    }
  }
  if (r === null && (t.f & 2) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (tt === null || !gn.call(tt, t))) {
    var s = (
      /** @type {Derived} */
      t
    );
    (s.f & 512) !== 0 && (s.f ^= 512, Wr?.delete(s)), s.v !== mt && jn(s), to(s), Si(s);
  }
}
function Si(e) {
  var t = e.edges;
  if (t !== null)
    for (var r = 0; r < t.length; r++)
      ha(e, t[r]);
}
function Yn(e) {
  var t = e.f;
  if ((t & 16384) === 0) {
    kt(e, 1024);
    var r = Ne;
    Ne = e;
    try {
      if ((t & 16777232) !== 0 ? go(e) : ki(e), As(e), (e.f & 16384) !== 0) return;
      var a = Vs(e);
      e.teardown = typeof a == "function" ? a : null, (t & 96) === 0 && (e.wv = Bn);
      var i;
      ps && Gl && (e.f & 2048) !== 0 && e.edges;
    } finally {
      Ne = r;
    }
  }
}
async function No() {
  await Promise.resolve(), Ft();
}
function n(e) {
  var t = e.f, r = (t & 2) !== 0, a = !1, i = null;
  if (Ee !== null && !er) {
    var s = Ne !== null && (Ne.f & 16384) !== 0;
    if (!s && (ur === null || !ur.has(e))) {
      a = r && (e.f & 512) === 0 && (Ee.f & 512) !== 0;
      var l = Ee.deps;
      if ((Ee.f & 2097152) !== 0)
        e.rv < Zr && (e.rv = Zr, tt === null && l !== null && l[It] === e ? It++ : tt === null ? tt = [e] : tt.push(e));
      else {
        i = Ee;
        var o = Ee.edges;
        (o === null || !gn.call(o, e)) && (Ee.edges = o === null ? [e] : [...o, e]), qs(e, Ee);
      }
    }
  }
  if (kr) {
    var f = js(e);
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
    ), g = (d.f & 32768) === 0;
    if (a && (d.f |= 512), (t & 512) === 0 && !g && fr === 0) {
      fr = 1;
      try {
        Be === null ? Pn(d) : u = oa(d);
      } finally {
        Eo();
      }
    } else Be === null ? Pn(d) : u = oa(d);
    if (u !== void 0 && (d.f & 512) === 0 && Ee !== null && !er && (Ee.f & 2097152) !== 0) {
      var A = (vn ??= /* @__PURE__ */ new Map()).get(d);
      vn.set(d, A === void 0 || A === u.wv ? u.wv : -1);
    }
    a && !g && (Ts(d), Ks(d));
  } else Be !== null && (u = Be.get(e));
  if (i !== null && Ao(i, e, u === void 0 ? e.wv : u.wv), u !== void 0 && u !== e) {
    if (u.e) throw u.v;
    return u.v;
  }
  if ((e.f & 8388608) !== 0)
    throw e.v;
  return e.v;
}
function Ao(e, t, r) {
  var a = Ps(e), i = a.deps;
  a.dv !== null && (i === null || !gn.call(i, t)) && (a.deps = i === null ? [t] : [...i, t], a.dv.push(r));
}
function Ks(e) {
  if (e.f |= 512, e.edges !== null)
    for (const t of e.edges)
      qs(t, e), (t.f & 2) !== 0 && (t.f & 512) === 0 && (Ts(
        /** @type {Derived} */
        t
      ), Ks(
        /** @type {Derived} */
        t
      ));
}
function js(e) {
  var t = e.wv > ya ? void 0 : et?.reverted_values.get(e);
  if ((e.f & 2) === 0) return t;
  var r = (
    /** @type {Derived} */
    e
  ), a = (et ?? da()).derived_cache, i = a.get(r);
  if (i !== void 0) return i;
  var s = t ?? Be?.get(r), l = s === void 0 ? (r.f & 67108864) !== 0 : s.assigned, o = s === void 0 && !l ? r.dv : null, f = r.deps ?? [], u = l || o !== null, d = o?.length ?? f.length;
  s ??= {
    v: r.v,
    wv: r.wv,
    e: (r.f & 8388608) !== 0,
    assigned: (r.f & 67108864) !== 0
  };
  for (var g = 0; u && g < d; g++) {
    var A = Ws(f[g]);
    u = o === null ? A <= s.wv : A === o[g];
  }
  return u ? i = s : (wa(r), i = Ms, s.wv < i.wv && !s.e && !i.e && r.equals.call(s, i.v) && (i.wv = s.wv)), a.set(r, i), i;
}
function Ws(e) {
  return (js(e) ?? Be?.get(e) ?? e).wv;
}
function ka(e) {
  var t = er;
  try {
    return er = !0, e();
  } finally {
    er = t;
  }
}
function La(e) {
  return (Be?.get(e) ?? e).v;
}
function Ki(e) {
  var t = kr && e.wv <= ya ? et?.reverted_values.get(e) : void 0;
  return (t ?? Be?.get(e) ?? e).v;
}
function Ht(e) {
  if (typeof e != "object" || e === null || fn in e || fs in e)
    return e;
  const t = hi(e);
  if (t !== gs && t !== Sl)
    return e;
  var r = /* @__PURE__ */ new Map(), a = Kn(e), i = /* @__PURE__ */ L(0), s = Jr, l = (f) => {
    if (Jr === s)
      return f();
    var u = Ee, d = Jr;
    dr(null), Hi(s);
    var g = f();
    return dr(u), Hi(d), g;
  };
  a && r.set("length", /* @__PURE__ */ L(
    /** @type {any[]} */
    e.length
  ));
  var o = (f, u) => l(() => {
    var d = u?.writable ? u.value : mt, g = /* @__PURE__ */ L(d);
    try {
      g.v = Ht(d);
    } catch {
    }
    return g;
  });
  return new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(f, u, d) {
        (!("value" in d) || d.configurable === !1 || d.enumerable === !1 || d.writable === !1) && Vl(), In(i);
        var g = r.get(u);
        return g === void 0 ? l(() => {
          var A = /* @__PURE__ */ L(d.value);
          return r.set(u, A), A;
        }) : Nr(g, d.value, !0), !0;
      },
      deleteProperty(f, u) {
        In(i);
        var d = r.get(u);
        return d === void 0 && u in f && (d = o(u, Ar(f, u)), r.set(u, d)), d !== void 0 && (Nr(d, mt), Li(i)), !0;
      },
      get(f, u, d) {
        if (u === fn)
          return e;
        var g = r.get(u), A = u in f;
        if (g === void 0 && (!A || Ar(f, u)?.writable) && (g = l(() => {
          var O = Ht(A ? f[u] : mt), te = /* @__PURE__ */ L(O);
          return te;
        }), r.set(u, g)), g !== void 0) {
          var F = n(g);
          return F === mt ? void 0 : F;
        }
        return Reflect.get(f, u, d);
      },
      getOwnPropertyDescriptor(f, u) {
        this.has?.(f, u);
        var d = Reflect.getOwnPropertyDescriptor(f, u), g = r.get(u);
        if (g !== void 0) {
          var A = n(g);
          if (A === mt)
            return;
          if (d && "value" in d)
            d.value = A;
          else
            return {
              enumerable: !0,
              configurable: !0,
              value: A,
              writable: !0
            };
        }
        return d;
      },
      has(f, u) {
        if (u === fn)
          return !0;
        var d = r.get(u), g = d === void 0 && Reflect.has(f, u);
        if (d !== void 0 || (Ne !== null || Ee !== null) && (!g || Ar(f, u)?.writable)) {
          d === void 0 && (d = l(() => {
            var F = g ? Ht(f[u]) : mt, O = /* @__PURE__ */ L(F);
            return O;
          }), r.set(u, d));
          var A = n(d);
          return A !== mt;
        }
        return g;
      },
      set(f, u, d, g) {
        In(i);
        var A = r.get(u), F = u in f;
        if (a && u === "length")
          for (var O = d; O < La(
            /** @type {Source<number>} */
            A
          ); O += 1) {
            var te = r.get(O + "");
            te === void 0 && O in f && (te = o(O + "", Ar(f, O)), r.set(O + "", te)), te !== void 0 && Nr(te, mt);
          }
        var y = Ar(f, u);
        if (A === void 0)
          (!F || y?.writable) && (A = o(u, y), Nr(A, Ht(d)), r.set(u, A));
        else {
          F = La(A) !== mt;
          var X = l(() => Ht(d));
          Nr(A, X);
        }
        if (y?.set && y.set.call(g, d), !F) {
          if (a && typeof u == "string") {
            var P = (
              /** @type {Source<number>} */
              r.get("length")
            ), H = Number(u);
            Number.isInteger(H) && H >= La(P) && Nr(P, H + 1);
          }
          Li(i);
        }
        return !0;
      },
      ownKeys(f) {
        n(i);
        var u = Reflect.ownKeys(f).filter((A) => {
          var F = r.get(A);
          return F === void 0 || Ki(F) !== mt;
        });
        for (var [d, g] of r)
          Ki(g) !== mt && !(d in f) && u.push(d);
        return u;
      },
      setPrototypeOf() {
        Yl();
      }
    }
  );
}
function ji(e) {
  try {
    if (e !== null && typeof e == "object" && fn in e)
      return e[fn];
  } catch {
  }
  return e;
}
function Fi(e, t) {
  return Object.is(ji(e), ji(t));
}
var Wi, Zs = ms, Js = ms;
function Do() {
  if (Wi === void 0) {
    Wi = window;
    var e = Element.prototype, t = Node.prototype, r = Text.prototype;
    Zs = Ar(t, "firstChild").get, Js = Ar(t, "nextSibling").get, Mi(e) && (e[Qa] = void 0, e[ds] = null, e[ei] = void 0, e.__e = void 0), Mi(r) && (r[ti] = void 0);
  }
}
function So(e) {
  return document.createTextNode(e);
}
function Un() {
  return document.createTextNode("");
}
function pn() {
  return document.createTextNode("");
}
// @__NO_SIDE_EFFECTS__
function Ot(e) {
  return (
    /** @type {TemplateNode | null} */
    Zs.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function cr(e) {
  return (
    /** @type {TemplateNode | null} */
    Js.call(e)
  );
}
function x(e, t) {
  if (!de)
    return /* @__PURE__ */ Ot(e);
  var r = /* @__PURE__ */ Ot(_e);
  if (r === null)
    r = /** @type {TemplateNode} */
    vr(_e, Un());
  else if (t && _r(r) !== Gn) {
    var a = Un();
    return Mr(r, a), $t(a), a;
  }
  return t && Ta(
    /** @type {Text} */
    r
  ), $t(r), r;
}
function Ce(e, t = !1) {
  if (!de) {
    var r = /* @__PURE__ */ Ot(e);
    return Oo(r) && Qr(r) === "" ? /* @__PURE__ */ cr(r) : r;
  }
  if (t) {
    if (_r(_e) !== Gn) {
      var a = Un();
      return _e && Mr(_e, a), $t(a), a;
    }
    Ta(
      /** @type {Text} */
      _e
    );
  }
  return _e;
}
function k(e, t = !1) {
  if (!de)
    return /* @__PURE__ */ Ot(e);
  var r = x(e, t);
  return b(e), r;
}
function v(e, t = 1, r = !1) {
  let a = de ? _e : e;
  for (var i; t--; )
    i = a, a = /** @type {TemplateNode} */
    /* @__PURE__ */ cr(a);
  if (!de)
    return a;
  if (r) {
    if (_r(a) !== Gn) {
      var s = Un();
      return a === null ? i && Io(i, s) : Mr(a, s), $t(s), s;
    }
    Ta(
      /** @type {Text} */
      a
    );
  }
  return $t(a), a;
}
function Xs(e) {
  e.textContent = "";
}
function Qs() {
  if (Dr === null) return !1;
  var e = (
    /** @type {Effect} */
    Ne.f
  );
  return (e & 32768) !== 0;
}
function el(e, t, r) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElement(e)
  );
}
function Hn() {
  return document.createDocumentFragment();
}
function Fo(e = "") {
  return document.createComment(e);
}
function tl(e, t, r = "") {
  if (t.startsWith("xlink:")) {
    e.setAttributeNS("http://www.w3.org/1999/xlink", t, r);
    return;
  }
  return e.setAttribute(t, r);
}
function Ta(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && _r(t) === Gn; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
function Oo(e) {
  return e instanceof Comment;
}
function _r(e) {
  if (e != null)
    return e.nodeType;
}
function Oi(e) {
  return e.nodeName;
}
function Ii(e) {
  return (
    /** @type {TemplateNode | null} */
    e.lastChild
  );
}
function rl(e) {
  return (
    /** @type {TemplateNode | null} */
    e.parentNode
  );
}
function vr(e, t) {
  return e.appendChild(t);
}
function Mr(e, t) {
  e.before(t);
}
function Io(e, t) {
  e.after(t);
}
function $i(e) {
  e.remove();
}
function $o(e, t) {
  return (
    /** @type {ChildNode} */
    e.removeChild(t)
  );
}
function Mo(e, t) {
  e.nodeValue = t;
}
function Qr(e) {
  return e.nodeValue;
}
function Ra(e, t) {
  return e.getAttribute(t);
}
function Ca(e, t) {
  e.removeAttribute(t);
}
function oi(e, t) {
  return e.hasAttribute(t);
}
function zo(e, t) {
  e.innerHTML = t;
}
function nl(e, t) {
  return document.importNode(e, t);
}
function al(e, t, r, a) {
  e.addEventListener(t, r, a);
}
function Lo(e, t, r, a) {
  e.removeEventListener(t, r, a);
}
function Po(e, t, r, a) {
  e.style.setProperty(t, r, a);
}
function Bo(e, t) {
  e.style.removeProperty(t);
}
function Vo(e, t) {
  e.style.cssText = t;
}
function Yo(e, t, r) {
  e.classList.toggle(t, r);
}
Do();
const Uo = "5";
typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(Uo);
const Ho = ':host{display:block}.bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.bar.start{justify-content:flex-start;gap:8px}.tabs{display:flex;gap:6px;flex-wrap:wrap}.tab{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid transparent;background:transparent;color:var(--nx-muted, #697584);font:inherit;cursor:pointer}.tab:hover{color:var(--nx-ink, #18222e)}.tab.active{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);font-weight:600}.panel{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px}h2,h3{margin:0 0 10px;font-size:1.05rem}.detail-title{font-size:1.2rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:14px}.card{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);display:flex;flex-direction:column;gap:2px;color:var(--nx-muted, #697584)}.num{font-size:1.8rem;font-weight:700;color:var(--nx-ink, #18222e)}.kv{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:6px 18px;margin:0}.kv dt{color:var(--nx-muted, #697584)}.kv dd{margin:0;overflow-wrap:anywhere}.mono{font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.9em}.muted{color:var(--nx-muted, #697584)}.small{font-size:.85em;margin:8px 0 0}.list{margin:0;padding-left:18px}.badge{display:inline-block;padding:2px 10px;border-radius:99px;font-size:.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e)}.badge.ok{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854)}.badge.warn{background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117)}.badge.bad{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e)}.meters{display:grid;gap:14px;margin-bottom:14px}.meter{height:10px;border-radius:99px;background:var(--nx-line, #e2e7ec);overflow:hidden;margin-top:4px}.meter span{display:block;height:100%;background:var(--nx-accent, #286854)}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top}th{color:var(--nx-muted, #697584);font-weight:600;font-size:.85rem}.link{display:inline-flex;align-items:flex-start;background:none;border:0;padding:0;min-height:44px;font:inherit;font-weight:600;color:var(--nx-accent, #286854);cursor:pointer;text-align:left}.link:hover{text-decoration:underline}.alert{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px}.alert p{margin:0 0 8px}.btn{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer}.btn:hover{border-color:var(--nx-accent, #286854)}.btn:focus-visible,.tab:focus-visible,.link:focus-visible,select:focus-visible,.log:focus-visible{outline:2px solid var(--nx-accent, #286854);outline-offset:2px}.tail{display:flex;align-items:center;gap:8px;color:var(--nx-muted, #697584)}select{min-height:36px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;padding:0 8px}.log{margin:10px 0 0;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--nx-bg, #f5f6f8);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius-sm, 8px);padding:12px;font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.85rem}.app-row{overflow-wrap:anywhere}.app-row .link{align-items:center;font-size:1.04rem;overflow-wrap:anywhere}.identity,.controls,.symbol,.launch{display:flex;align-items:center;gap:10px}.identity,.identity>div{min-width:0}.controls{flex-wrap:wrap;margin-top:12px}.symbol{width:44px;height:44px;flex-shrink:0;justify-content:center;color:var(--nx-accent);background:var(--nx-soft);border-radius:var(--nx-radius-sm,8px)}.launch{text-decoration:none;color:var(--nx-accent);font-weight:600;box-sizing:border-box}.danger{color:var(--nx-red,#b3261e)}.confirm{padding:14px;margin-top:12px;background:var(--nx-bg);border-radius:var(--nx-radius-sm,8px)}.confirm input{display:block;margin-top:6px;max-width:100%;width:28em;box-sizing:border-box;padding:10px;border:1px solid var(--nx-line);border-radius:8px;font:inherit;color:inherit;background:var(--nx-panel)}button:disabled{opacity:.55;cursor:default}.check-row{border-top:1px solid var(--nx-line);margin-top:12px;padding-top:12px;overflow-wrap:anywhere}.check-row .controls,.controls .small{margin-top:0}.tabs{position:relative}.submenu{position:absolute;top:calc(100% + 4px);left:0;z-index:5;display:grid;min-width:205px;background:var(--nx-panel);border:1px solid var(--nx-line);border-radius:12px;padding:6px;box-shadow:0 10px 24px #13263c1a}.submenu button{text-align:left}.submenu button:hover,.picks button[aria-pressed=true]{background:var(--nx-soft);color:var(--nx-accent)}.toolbar,.groupbar,.tools,.foot,.tagline,.picks,.summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.toolbar input{flex:1 1 230px}.toolbar select{min-height:44px;max-width:100%}input{box-sizing:border-box;font:inherit;color:inherit;min-width:0;max-width:100%;border:1px solid var(--nx-line);border-radius:8px;background:var(--nx-panel);padding:10px 12px;min-height:44px}.summary{font-size:.84rem;margin:12px 0 16px}.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,302px),1fr));gap:14px;align-items:start}.tile{display:flex;flex-direction:column;gap:12px;margin:0;padding:16px 16px 4px;min-width:0}.tile .row{flex-wrap:nowrap;align-items:flex-start}.tile .link{min-height:24px;color:inherit;max-width:100%}.tile .symbol{font-size:1.55rem}.tile .badge{flex-shrink:0}.subtitle{font-size:.83rem;margin-top:3px}.foot{min-height:26px;font-size:.86rem;justify-content:space-between}.foot:empty{display:none}.foot .small{margin:0;font-size:inherit}.groupbar{margin:22px 0 10px;font-size:1rem}.groupbar:after{content:"";height:1px;background:var(--nx-line);flex:1;order:1}.groupbar .plain{order:2}.groupname,.plain,.tagline button{background:none;color:inherit;border:none;cursor:pointer;font:inherit;padding:0;overflow-wrap:anywhere}.groupname{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-weight:650;min-height:38px;min-width:0}.groupname:disabled{opacity:1}.tools{border-top:1px solid var(--nx-line);justify-content:space-between;gap:4px}.plain,.tagline button{font-size:.82rem;color:var(--nx-muted);min-height:38px}.plain:hover,.tagline button:hover,.tagline button[aria-pressed=true]{color:var(--nx-accent);text-decoration:underline}.tagline button{min-height:24px;background:var(--nx-bg);border-radius:6px;padding:2px 7px;max-width:100%}button.badge{cursor:pointer;border:none;min-height:26px}.extra{line-height:1.6;font-size:.9rem}.tile .controls{margin:0 0 12px;gap:6px}.tile .btn{font-size:.87rem;padding:0 10px}dialog{background:var(--nx-panel);color:var(--nx-ink);padding:22px;border:1px solid var(--nx-line);border-radius:16px;box-sizing:border-box;width:min(480px,94vw);max-height:90dvh;overflow:auto;overflow-wrap:anywhere}dialog::backdrop{background:#12233573}dialog label{display:grid;gap:6px;margin-top:14px;font-weight:550}dialog input,dialog select{font-weight:400;width:100%}.picks{margin-top:8px;gap:6px}.picks .btn{min-height:36px;padding:0 9px;font-size:.93rem}.primary{color:var(--nx-panel);background:var(--nx-accent)}@media(max-width:600px){.toolbar input{flex-basis:100%}.toolbar>*{flex:auto}.bar .btn,.tab,.toolbar .btn{padding:0 10px;font-size:.9rem}.plain{min-height:44px}.kv{grid-template-columns:1fr}.groupname{gap:6px}.tile{padding:12px 12px 2px}}dialog fieldset{margin:16px 0 0;padding:8px 12px;border:1px solid var(--nx-line);border-radius:8px;min-width:0}.members{max-height:24vh;overflow:auto}.members label{display:flex;align-items:center;margin:0;font-weight:400;cursor:pointer;min-height:36px}.members input{width:18px;height:18px;min-height:18px;flex-shrink:0;accent-color:var(--nx-accent)}';
let Cn = null;
function Go(e) {
  e && (Cn || (Cn = new CSSStyleSheet(), Cn.replaceSync(Ho)), e.adoptedStyleSheets.includes(Cn) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, Cn]));
}
function qo(e) {
  return class extends e {
    constructor() {
      super(), Go(this.$$shadowRoot ?? this.shadowRoot);
    }
  };
}
const Ko = ["touchstart", "touchmove"];
function jo(e) {
  return Ko.includes(e);
}
const Sn = /* @__PURE__ */ Symbol("events"), ta = /* @__PURE__ */ Symbol("propagation stopped at"), il = /* @__PURE__ */ new Set(), ui = /* @__PURE__ */ new Set();
function Wo(e, t, r, a = {}) {
  function i(...s) {
    var l = (
      /** @type {Event} */
      s[0]
    );
    if (a.capture || fi.call(t, l), a.capture || l[ta] !== t)
      return $s(() => r?.call(this, l));
  }
  return al(t, e, i, a), i;
}
function Pa(e, t, r, a, i) {
  var s = { capture: a, passive: i }, l = Wo(e, t, r, s);
  // if there's a renderer we will never add to body, window or document.
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && wi(() => {
    Lo(t, e, l, s);
  });
}
function ne(e, t, r) {
  (t[Sn] ??= {})[e] = r;
}
function sl(e) {
  for (var t = 0; t < e.length; t++)
    il.add(e[t]);
  for (var r of ui)
    r(e);
}
const Qn = /* @__PURE__ */ new Map();
function Zo(e) {
  var t = /* @__PURE__ */ new Set(), r = (a) => {
    for (var i = 0; i < a.length; i++) {
      var s = a[i];
      if (!t.has(s)) {
        t.add(s);
        var l = jo(s);
        for (const u of [e, document]) {
          var o = Qn.get(u);
          o === void 0 && (o = /* @__PURE__ */ new Map(), Qn.set(u, o));
          var f = o.get(s);
          f === void 0 ? (u.addEventListener(s, fi, { passive: l }), o.set(s, 1)) : o.set(s, f + 1);
        }
      }
    }
  };
  return r(ba(il)), ui.add(r), () => {
    for (var a of t)
      for (const l of [e, document]) {
        var i = (
          /** @type {Map<string, number>} */
          Qn.get(l)
        ), s = (
          /** @type {number} */
          i.get(a)
        );
        --s == 0 ? (l.removeEventListener(a, fi), i.delete(a), i.size === 0 && Qn.delete(l)) : i.set(a, s);
      }
    ui.delete(r);
  };
}
let Ba = null, Va = !1;
function fi(e) {
  var t = this, r = e.cancelBubble;
  if (!(r && e[ta] === t)) {
    r || delete e[ta];
    var a = (
      /** @type {Node} */
      t.ownerDocument
    ), i = e.type, s = e.composedPath?.() || [], l = (
      /** @type {null | Element} */
      s[0] || e.target
    );
    Ba = e, Va || (Va = !0, setTimeout(() => {
      Va = !1, Ba = null;
    }));
    var o = 0, f = Ba === e && e[Sn];
    if (f) {
      var u = s.indexOf(f);
      if (u !== -1 && (t === document || t === /** @type {any} */
      window)) {
        e[Sn] = t;
        return;
      }
      var d = s.indexOf(t);
      if (d === -1)
        return;
      u <= d && (o = u);
    }
    if (l = /** @type {Element} */
    s[o] || e.target, l !== t) {
      Ln(e, "currentTarget", {
        configurable: !0,
        get() {
          return l || a;
        }
      });
      var g = Ee, A = Ne;
      dr(null), $r(null);
      try {
        for (var F, O = []; l !== null && l !== t; ) {
          try {
            var te = l[Sn]?.[i];
            te != null && (!/** @type {any} */
            l.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e.target === l) && te.call(l, e);
          } catch (y) {
            F ? O.push(y) : F = y;
          }
          if (e.cancelBubble) {
            r || (e[ta] = t);
            break;
          }
          o++, l = o < s.length ? (
            /** @type {Element} */
            s[o]
          ) : null;
        }
        if (F) {
          for (let y of O)
            queueMicrotask(() => {
              throw y;
            });
          throw F;
        }
      } finally {
        l = null, e[Sn] = t, delete e.currentTarget, dr(g), $r(A);
      }
    }
  }
}
const Jo = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function Xo(e) {
  return (
    /** @type {string} */
    Jo?.createHTML(e) ?? e
  );
}
function ll(e) {
  var t = el("template");
  return zo(t, Xo(e.replaceAll("<!>", "<!---->"))), t.content;
}
function tr(e, t) {
  var r = (
    /** @type {Effect} */
    Ne
  );
  r.nodes === null && (r.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function p(e, t) {
  var r = (t & cs) !== 0, a, i = !e.startsWith("<!>");
  return () => {
    if (de)
      return tr(_e, null), _e;
    a === void 0 && (a = ll(i ? e : "<!>" + e), r || (a = /** @type {TemplateNode} */
    /* @__PURE__ */ Ot(a)));
    var s = (
      /** @type {TemplateNode} */
      nl(a, !0)
    );
    if (r) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Ot(s)
      ), o = (
        /** @type {TemplateNode} */
        Ii(s)
      );
      tr(l, o);
    } else
      tr(s, s);
    return s;
  };
}
// @__NO_SIDE_EFFECTS__
function Qo(e, t, r = "svg") {
  var a = !e.startsWith("<!>"), i = (t & cs) !== 0, s = `<${r}>${a ? e : "<!>" + e}</${r}>`, l;
  return () => {
    if (de)
      return tr(_e, null), _e;
    if (!l) {
      var o = (
        /** @type {DocumentFragment} */
        ll(s)
      ), f = (
        /** @type {Element} */
        /* @__PURE__ */ Ot(o)
      );
      if (i)
        for (l = Hn(); /* @__PURE__ */ Ot(f); )
          vr(
            l,
            /** @type {TemplateNode} */
            /* @__PURE__ */ Ot(f)
          );
      else
        l = /** @type {Element} */
        /* @__PURE__ */ Ot(f);
    }
    var u = (
      /** @type {TemplateNode} */
      nl(l, !0)
    );
    if (i) {
      var d = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Ot(u)
      ), g = (
        /** @type {TemplateNode} */
        Ii(u)
      );
      tr(d, g);
    } else
      tr(u, u);
    return u;
  };
}
// @__NO_SIDE_EFFECTS__
function hr(e, t) {
  return /* @__PURE__ */ Qo(e, t, "svg");
}
function on(e = "") {
  if (!de) {
    var t = So(e + "");
    return tr(t, t), t;
  }
  var r = _e;
  return _r(r) !== Gn ? (Mr(r, r = Un()), $t(r)) : Ta(
    /** @type {Text} */
    r
  ), tr(r, r), r;
}
function Nn() {
  if (de)
    return tr(_e, null), _e;
  var e = Hn(), t = Fo(""), r = pn();
  return vr(e, t), vr(e, r), tr(t, r), e;
}
function c(e, t) {
  if (de) {
    var r = (
      /** @type {Effect & { nodes: EffectNodes }} */
      Ne
    );
    ((r.f & 32768) === 0 || r.nodes.end === null) && (r.nodes.end = _e), ga();
    return;
  }
  e !== null && Mr(
    e,
    /** @type {Node} */
    t
  );
}
var eu = 589824;
class tu {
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
  #r = de ? _e : null;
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
  #T = !1;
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
  constructor(t, r, a, i) {
    this.#e = t, this.#t = r, this.#a = (s) => {
      var l = (
        /** @type {Effect} */
        Ne
      );
      l.b = this, l.f |= 128, a(s);
    }, this.parent = /** @type {Effect} */
    Ne.b, this.transform_error = i ?? this.parent?.transform_error ?? ((s) => s), this.#i = yi(() => {
      if (de) {
        const s = _i(
          /** @type {TemplateNode} */
          this.#r
        );
        if (ga(), s.startsWith(ri)) {
          const o = JSON.parse(s.slice(ri.length));
          this.#d(o);
        } else
          this.#c();
      } else
        this.#p();
    }, eu), de && (this.#e = _e);
  }
  #c() {
    var t = de;
    try {
      this.#s = Or(() => this.#a(this.#e));
    } catch (r) {
      t && or(!0), this.error(r);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #d(t) {
    const r = this.#t.failed, { reset: a, invoke_onerror: i } = this.#h(t);
    _n(i), r && (this.#l = Or(() => {
      r(
        this.#e,
        () => t,
        () => a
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
    var r = !1, a = !1;
    const i = () => {
      if (!this.#v()) {
        if (r) {
          Nl();
          return;
        }
        r = !0, a && Hl(), this.#l !== null && hn(this.#l, () => {
          this.#l = null;
        }), this.#g(() => {
          this.#p();
        });
      }
    };
    return { reset: i, invoke_onerror: () => {
      if (!this.#v())
        try {
          a = !0, this.#t.onerror?.(t, i), a = !1;
        } catch (l) {
          ma(l, this.#i && this.#i.parent);
        }
    } };
  }
  #v() {
    return (this.#i.f & 33570816) !== 0;
  }
  #E() {
    this.#t.pending;
  }
  #p() {
    try {
      this.local_pending_count = 0, this.#s = Or(() => {
        this.#a(this.#e);
      });
      const a = pi ? this.#t.pending : void 0;
      var t = rr.ensure(), r;
      a && this.is_ready(t);
    } catch (a) {
      this.error(a);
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
    var r = Ne, a = Ee, i = Tt;
    $r(this.#i), dr(this.#i), la(this.#i.ctx);
    try {
      return rr.ensure(), t();
    } finally {
      $r(r), dr(a), la(i);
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
    this.is_pending = !1, this.#n && hn(this.#n, () => {
      this.#n = null;
    }), this.#u && (Mr(this.#e, this.#u), this.#u = null);
  }
  /**
   * @param {Effect[]} queue
   */
  queue_effects(t) {
    for (const r of this.#f)
      kt(r, 2048), t.push(r);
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
  (e[ti] ??= Qr(e)) && (e[ti] = r, Mo(e, `${r}`));
}
function ol(e, t) {
  return ul(e, t);
}
function ru(e, t) {
  t.intro = t.intro ?? !1;
  const r = t.target, a = de, i = _e;
  try {
    for (var s = /* @__PURE__ */ Ot(r); s && (_r(s) !== qn || Qr(s) !== _s); )
      s = /* @__PURE__ */ cr(s);
    if (!s)
      throw Ir;
    or(!0), $t(
      /** @type {Comment} */
      s
    );
    const l = ul(e, { ...t, anchor: s });
    return or(!1), /**  @type {Exports} */
    l;
  } catch (l) {
    if (l instanceof Error && l.message.split(`
`).some((o) => o.startsWith("https://svelte.dev/e/")))
      throw l;
    return l !== Ir && console.warn("Failed to hydrate: ", l), t.recover === !1 && Bl(), Xs(r), or(!1), ol(e, t);
  } finally {
    or(a), $t(i);
  }
}
function ul(e, t) {
  return nu(e, t);
}
function nu(e, { target: t, anchor: r, props: a = {}, events: i, context: s, intro: l = !0, transformError: o, renderer: f }) {
  var u = void 0, d = po(() => {
    var g = r ?? /** @type {Text} */
    vr(
      /** @type {Node} */
      t,
      pn()
    );
    new tu(
      /** @type {TemplateNode} */
      g,
      {
        pending: () => {
        }
      },
      (F) => {
        bi({});
        var O = (
          /** @type {ComponentContext} */
          Tt
        );
        if (s && (O.c = s), i && (a.$$events = i), de && tr(
          /** @type {TemplateNode} */
          F,
          null
        ), u = e(F, a) || Ei(), de && (Ne.nodes.end = _e, _e === null || _r(_e) !== qn || Qr(_e) !== ci))
          throw pa(), Ir;
        mi();
      },
      o
    );
    var A = f ? null : Zo(
      /** @type {EventTarget} */
      t
    );
    return () => {
      if (A?.(), g !== r) {
        var F = rl(
          /** @type {Node} */
          g
        );
        F && $o(
          F,
          /** @type {ChildNode} */
          g
        );
      }
    };
  });
  return di.set(u, d), u;
}
let di = /* @__PURE__ */ new WeakMap();
function au(e, t) {
  const r = di.get(e);
  return r ? (di.delete(e), r(t)) : Promise.resolve();
}
class iu {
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
    this.anchor = t, this.#i = r, this.#s = ks;
  }
  /**
   * @param {Batch} batch
   */
  #n = (t) => {
    if (this.#e.has(t)) {
      var r = (
        /** @type {Key} */
        this.#e.get(t)
      ), a = this.#r.get(r);
      if (a)
        ca(a), this.#a.delete(r);
      else {
        var i = this.#t.get(r);
        i && (ca(i.effect), this.#r.set(r, i.effect), this.#t.delete(r), $i(
          /** @type {ChildNode} */
          Ii(i.fragment)
        ), Mr(this.anchor, i.fragment), a = i.effect, a.f &= -33554433);
      }
      this.#l(t);
      for (const [s, l] of this.#r) {
        if (s === r || this.#a.has(s)) continue;
        const o = () => {
          if (Array.from(this.#e.values()).includes(s)) {
            var u = Hn();
            Os(l, u), vr(u, pn()), this.#t.set(s, { effect: l, fragment: u });
          } else
            qt(l);
          this.#a.delete(s), this.#r.delete(s);
        };
        this.#i || !a ? (this.#a.add(s), hn(l, o, !1)) : o();
      }
    }
  };
  /**
   * @param {Batch} batch
   */
  #l = (t) => {
    for (const a of this.#e.keys())
      (a === t || !a.linked) && this.#e.delete(a);
    const r = Array.from(this.#e.values());
    for (const [a, i] of this.#t)
      r.includes(a) || (qt(i.effect), this.#t.delete(a));
  };
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, r) {
    var a = (
      /** @type {Batch} */
      Pe
    ), i = Qs();
    if (r && !this.#r.has(t) && !this.#t.has(t))
      if (i) {
        var s = Hn(), l = pn();
        vr(s, l);
        var o = Or(() => r(l));
        o.f |= 33554432, a.unskip_new_effect(o), this.#t.set(t, { effect: o, fragment: s });
      } else
        this.#r.set(
          t,
          Or(() => r(this.anchor))
        );
    if (this.#e.set(a, t), i) {
      for (const [u, d] of this.#r)
        u === t ? a.unskip_effect(d) : a.skip_effect(d);
      for (const [u, d] of this.#t)
        u === t ? a.unskip_effect(d.effect) : a.skip_effect(d.effect);
      a.oncommit(this.#n), a.ondiscard(this.#l);
    } else if (de && (this.anchor = _e), this.#n(a), a !== null && a.has_skipped_branches) {
      var f = this.#r.get(t);
      f !== void 0 && a.unskip_effect(f);
    }
  }
}
function N(e, t, r = !1) {
  var a;
  de && (a = _e, ga());
  var i = new iu(e), s = r ? 65536 : 0;
  function l(o, f) {
    if (de) {
      var u = _i(
        /** @type {TemplateNode} */
        a
      );
      if (o !== parseInt(u.substring(1))) {
        var d = ni();
        $t(d), i.anchor = d, or(!1), i.ensure(o, f), or(!0);
        return;
      }
    }
    i.ensure(o, f);
  }
  yi(() => {
    var o = !1;
    t((f, u = 0) => {
      o = !0, l(u, f);
    }), o || l(-1, null);
  }, s);
}
const Zi = [...` 	
\r\f \v\uFEFF`];
function su(e, t, r) {
  var a = e == null ? "" : "" + e;
  if (t && (a = a ? a + " " + t : t), r) {
    for (var i of Object.keys(r))
      if (r[i])
        a = a ? a + " " + i : i;
      else if (a.length)
        for (var s = i.length, l = 0; (l = a.indexOf(i, l)) >= 0; ) {
          var o = l + s;
          (l === 0 || Zi.includes(a[l - 1])) && (o === a.length || Zi.includes(a[o])) ? a = (l === 0 ? "" : a.substring(0, l)) + a.substring(o + 1) : l = o;
        }
  }
  return a === "" ? null : a;
}
function Ji(e, t = !1) {
  var r = t ? " !important;" : ";", a = "";
  for (var i of Object.keys(e)) {
    var s = e[i];
    s != null && s !== "" && (a += " " + i + ": " + s + r);
  }
  return a;
}
function lu(e, t) {
  if (t) {
    var r = "", a, i;
    return Array.isArray(t) ? (a = t[0], i = t[1]) : a = t, a && (r += Ji(a)), i && (r += Ji(i, !0)), r = r.trim(), r === "" ? null : r;
  }
  return String(e);
}
function dt(e, t) {
  return t;
}
function ou(e, t, r) {
  for (var a = [], i = t.length, s, l = 0; l < i; l++) {
    let d = t[l];
    hn(
      d,
      () => {
        if (s) {
          if (s.pending.delete(d), s.done.add(d), s.pending.size === 0) {
            var g = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            vi(e, ba(s.done)), g.delete(s), g.size === 0 && (e.outrogroups = null);
          }
        } else
          a.push(d);
      },
      !1
    );
  }
  if (a.length === i) {
    var o = r !== null && e.pending.size === 0;
    if (o) {
      var f = (
        /** @type {Element} */
        r
      ), u = (
        /** @type {Element} */
        rl(f)
      );
      Xs(u), vr(u, f), e.items.clear();
    }
    vi(e, t, !o);
  } else {
    s = {
      pending: new Set(t),
      done: new Set(a)
    };
    for (const d of a)
      s.pending.delete(d);
    (e.outrogroups ??= /* @__PURE__ */ new Set()).add(s);
  }
}
function fl(e) {
  var t = /* @__PURE__ */ new Set();
  for (const r of e.pending.values())
    for (const a of r)
      t.add(
        /** @type {EachItem} */
        e.items.get(a).e
      );
  return t;
}
function vi(e, t, r = !0) {
  for (var a = e.pending.size > 0 ? fl(e) : void 0, i = 0; i < t.length; i++) {
    var s = t[i];
    if (a?.has(s)) {
      s.f |= 33554432;
      const l = Hn();
      Os(s, l), s !== e.effect.last && (Xt(e, s.prev, s.next), Xt(e, e.effect.last, s), Xt(e, s, null));
    } else
      qt(t[i], r);
  }
}
function uu(e, t) {
  if (e.outrogroups !== null) {
    for (const r of e.outrogroups)
      if (r.pending.has(t) || r.done.has(t)) return !0;
  }
  return !1;
}
var Xi = /* @__PURE__ */ new WeakMap(), Qi = {};
function es() {
  var e = Xi.get(Qi);
  if (e) return e;
  var t = pn();
  return Xi.set(Qi, t), t;
}
function We(e, t, r, a, i, s = null) {
  var l = e, o = /* @__PURE__ */ new Map(), f = (t & vs) !== 0;
  if (f) {
    var u = (
      /** @type {Element} */
      e
    );
    l = de ? $t(/* @__PURE__ */ Ot(u)) : (
      /** @type {Text} */
      vr(u, pn())
    );
  }
  de && ga();
  var d = null, g = /* @__PURE__ */ Ql(() => {
    var H = r();
    return (
      /** @type {V[]} */
      Kn(H) ? H : H == null ? [] : ba(H)
    );
  }), A = /* @__PURE__ */ new Map(), F = !0;
  function O(H) {
    if ((P.effect.f & 16384) === 0) {
      P.pending.delete(H);
      var V = n(g);
      P.fallback = d, fu(P, V, l, t, a), d !== null && (V.length === 0 ? (d.f & 33554432) === 0 ? ca(d) : (d.f ^= 33554432, Fn(d, null, l)) : hn(d, () => {
        d = null;
      })), y();
    }
  }
  function te(H) {
    P.pending.delete(H), (P.effect.f & 16384) === 0 && y();
  }
  function y() {
    for (var H, V = P.effect.last; V !== null; ) {
      var Ve = V.prev;
      if ((V.f & 32) !== 0 && V !== d) {
        if ((V.f & 33554432) === 0) break;
        H ??= fl(P), !H.has(V) && !uu(P, V) && qt(V);
      }
      V = Ve;
    }
  }
  var X = yi(() => {
    var H = (
      /** @type {V[]} */
      n(g)
    ), V = H.length;
    let Ve = !1;
    if (de) {
      var Ke = _i(l) === hs;
      Ke !== (V === 0) && (l = ni(), $t(l), or(!1), Ve = !0);
    }
    for (var Ue = /* @__PURE__ */ new Set(), he = (
      /** @type {Batch} */
      Pe
    ), ft = Qs(), st = 0; st < V; st += 1) {
      de && _r(_e) === qn && Qr(_e) === ci && (l = /** @type {Comment} */
      _e, Ve = !0, or(!1));
      var rt = H[st], Mt = a(rt, st), Je = F ? null : o.get(Mt);
      Je ? (Je.v && fa(Je.v, rt), Je.i && fa(Je.i, st), ft && he.unskip_effect(Je.e)) : (Je = du(
        o,
        F ? l : es(),
        rt,
        Mt,
        st,
        i,
        t,
        r
      ), F || (Je.e.f |= 33554432, ft && he.unskip_new_effect(Je.e)), o.set(Mt, Je)), Ue.add(Mt);
    }
    if (V === 0 && s && !d && (F ? d = Or(() => s(l)) : (d = Or(() => s(es())), d.f |= 33554432, ft && he.unskip_new_effect(d))), ft && d !== null && (V === 0 ? he.unskip_effect(d) : he.skip_effect(d)), V > Ue.size && $l(), de && V > 0 && $t(ni()), !F) {
      if (A.set(he, Ue), ft) {
        for (const [Kt, pr] of o)
          Ue.has(Kt) || he.skip_effect(pr.e);
        he.oncommit(O), he.ondiscard(te);
      } else if (O(he), he !== null && he.has_skipped_branches) {
        for (const Kt of Ue) {
          var Rt = o.get(Kt);
          Rt !== void 0 && he.unskip_effect(Rt.e);
        }
        V === 0 && d !== null && he.unskip_effect(d);
      }
    }
    Ve && or(!0), n(g);
  }), P = { effect: X, flags: t, items: o, pending: A, outrogroups: null, fallback: d };
  F = !1, de && (l = _e);
}
function An(e) {
  for (; e !== null && (e.f & 32) === 0; )
    e = e.next;
  return e;
}
function fu(e, t, r, a, i) {
  var s = (a & yl) !== 0, l = t.length, o = e.items, f = An(e.effect.first), u, d = null, g, A = [], F = [], O, te, y, X;
  if (s)
    for (X = 0; X < l; X += 1)
      O = t[X], te = i(O, X), y = /** @type {EachItem} */
      o.get(te).e, (y.f & 33554432) === 0 && (y.nodes?.a?.measure(), (g ??= /* @__PURE__ */ new Set()).add(y));
  for (X = 0; X < l; X += 1) {
    if (O = t[X], te = i(O, X), y = /** @type {EachItem} */
    o.get(te).e, e.outrogroups !== null)
      for (const rt of e.outrogroups)
        rt.pending.delete(y), rt.done.delete(y);
    if ((y.f & 8192) !== 0 && (ca(y), s && (y.nodes?.a?.unfix(), (g ??= /* @__PURE__ */ new Set()).delete(y))), (y.f & 33554432) !== 0)
      if (y.f ^= 33554432, y === f)
        Fn(y, null, r);
      else {
        var P = d ? d.next : f;
        y === e.effect.last && (e.effect.last = y.prev), y.prev && (y.prev.next = y.next), y.next && (y.next.prev = y.prev), Xt(e, d, y), Xt(e, y, P), Fn(y, P, r), d = y, A = [], F = [], f = An(d.next);
        continue;
      }
    if (y !== f) {
      if (u !== void 0 && u.has(y)) {
        if (A.length < F.length) {
          var H = F[0], V;
          d = H.prev;
          var Ve = A[0], Ke = A[A.length - 1];
          for (V = 0; V < A.length; V += 1)
            Fn(A[V], H, r);
          for (V = 0; V < F.length; V += 1)
            u.delete(F[V]);
          Xt(e, Ve.prev, Ke.next), Xt(e, d, Ve), Xt(e, Ke, H), f = H, d = Ke, X -= 1, A = [], F = [];
        } else
          u.delete(y), Fn(y, f, r), Xt(e, y.prev, y.next), Xt(e, y, d === null ? e.effect.first : d.next), Xt(e, d, y), d = y;
        continue;
      }
      for (A = [], F = []; f !== null && f !== y; )
        (u ??= /* @__PURE__ */ new Set()).add(f), F.push(f), f = An(f.next);
      if (f === null)
        continue;
    }
    (y.f & 33554432) === 0 && A.push(y), d = y, f = An(y.next);
  }
  if (e.outrogroups !== null) {
    for (const rt of e.outrogroups)
      rt.pending.size === 0 && (vi(e, ba(rt.done)), e.outrogroups?.delete(rt));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (f !== null || u !== void 0) {
    var Ue = [];
    if (u !== void 0)
      for (y of u)
        (y.f & 8192) === 0 && Ue.push(y);
    for (; f !== null; )
      (f.f & 8192) === 0 && f !== e.fallback && Ue.push(f), f = An(f.next);
    var he = Ue.length;
    if (he > 0) {
      var ft = (a & vs) !== 0 && l === 0 ? r : null;
      if (s) {
        for (X = 0; X < he; X += 1) {
          var st = Ue[X].nodes?.a;
          st?.measure(), st?.capture_size();
        }
        for (X = 0; X < he; X += 1) Ue[X].nodes?.a?.set_position();
        for (X = 0; X < he; X += 1) Ue[X].nodes?.a?.set_transform();
      }
      ou(e, Ue, ft);
    }
  }
  s && _n(() => {
    if (g !== void 0)
      for (y of g)
        y.nodes?.a?.apply();
  });
}
function du(e, t, r, a, i, s, l, o) {
  var f = (l & wl) !== 0 ? (l & kl) === 0 ? /* @__PURE__ */ Rs(r, !1, !1) : ua(r) : null, u = (l & xl) !== 0 ? ua(i) : null;
  return {
    v: f,
    i: u,
    e: Or(() => (s(t, f ?? r, u ?? i, o), () => {
      e.delete(a);
    }))
  };
}
function Fn(e, t, r) {
  if (e.nodes)
    for (var a = e.nodes.start, i = e.nodes.end, s = t && (t.f & 33554432) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : r; a !== null; ) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ cr(a)
      );
      if (Mr(s, a), a === i)
        return;
      a = l;
    }
}
function Xt(e, t, r) {
  t === null ? e.effect.first = r : t.next = r, r === null ? e.effect.last = t : r.prev = t;
}
function vu(e, t, r) {
  xi(() => {
    var a = ka(() => t(e, r?.()) || {});
    if (a?.destroy)
      return () => (
        /** @type {Function} */
        a.destroy()
      );
  });
}
function qr(e, t, r, a, i, s) {
  var l = (
    /** @type {any} */
    e[Qa]
  );
  if (de || l !== r || l === void 0 || // for edge case of `class={undefined}`
  // custom renderers only deal in attributes, so rather than toggling individual classes
  // (which would mean editing the `class` attribute), always set the whole thing
  gi) {
    var o = su(r, a, s);
    (!de || o !== Ra(e, "class")) && (o == null ? Ca(e, "class") : e.className = o), e[Qa] = r;
  } else if (s && i !== s)
    for (var f in s) {
      var u = !!s[f];
      (i == null || u !== !!i[f]) && Yo(
        /** @type {HTMLElement} */
        e,
        f,
        u
      );
    }
  return s;
}
function Ya(e, t = {}, r, a) {
  for (var i in r) {
    var s = r[i];
    t[i] !== s && (r[i] == null ? Bo(
      /** @type {HTMLElement} */
      e,
      i
    ) : Po(
      /** @type {HTMLElement} */
      e,
      i,
      s,
      a
    ));
  }
}
function ts(e, t, r, a) {
  var i = (
    /** @type {any} */
    e[ei]
  );
  if (de || i !== t || gi) {
    var s = lu(t, a);
    (!de || s !== Ra(e, "style")) && (s == null ? Ca(e, "style") : Vo(
      /** @type {HTMLElement} */
      e,
      s
    )), e[ei] = t;
  } else a && (Array.isArray(a) ? (Ya(e, r?.[0], a[0]), Ya(e, r?.[1], a[1], "important")) : Ya(e, r, a));
  return a;
}
function cu(e, t) {
  t ? oi(e, "selected") || tl(e, "selected", "") : Ca(e, "selected");
}
function _u(e, t) {
  var r = e.__defaultValue, a = e.multiple, i = a ? r ?? [] : null;
  if (!(a && !Kn(i))) {
    e.selectedIndex;
    for (var s of e.options) {
      var l = cn(s);
      cu(
        s,
        a ? (
          /** @type {any[]} */
          i.includes(l)
        ) : Fi(l, r)
      );
    }
  }
}
function dl(e, t, r = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!Kn(t))
      return Cl();
    for (var a of e.options)
      a.selected = t.includes(cn(a));
    return;
  }
  for (a of e.options) {
    var i = cn(a);
    if (Fi(i, t)) {
      a.selected = !0;
      return;
    }
  }
  (!r || t !== void 0) && (e.selectedIndex = -1);
}
function ra(e) {
  var t = new MutationObserver((r) => {
    r.every(hu) || ("__defaultValue" in e && _u(e), "__value" in e && dl(e, e.__value));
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
  }), wi(() => {
    t.disconnect();
  });
}
function na(e, t, r = t) {
  var a = /* @__PURE__ */ new WeakSet(), i = !0;
  Ri(e, "change", (s) => {
    var l = s ? "[selected]" : ":checked", o;
    if (e.multiple)
      o = [].map.call(e.querySelectorAll(l), cn);
    else {
      var f = e.querySelector(l) ?? // will fall back to first non-disabled option if no option is selected
      e.querySelector("option:not([disabled])");
      o = f && cn(f);
    }
    r(o), e.__value = o, Pe !== null && a.add(Pe);
  }), xi(() => {
    var s = t();
    if (!(e === document.activeElement && a.has(
      /** @type {Batch} */
      pt
    ))) {
      if (dl(e, s, i), i && s === void 0) {
        var l = e.querySelector(":checked");
        l !== null && (s = cn(l), r(s));
      }
      e.__value = s, i = !1;
    }
  });
}
function cn(e) {
  return "__value" in e ? e.__value : e.value;
}
function hu(e) {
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
const pu = /* @__PURE__ */ Symbol("is custom element"), gu = /* @__PURE__ */ Symbol("is html"), bu = El ? "link" : "LINK";
function Jt(e) {
  if (de) {
    var t = !1, r = () => {
      if (!t) {
        if (t = !0, oi(e, "value")) {
          var a = e.value;
          qe(e, "value", null), e.value = a;
        }
        if (oi(e, "checked")) {
          var i = e.checked;
          qe(e, "checked", null), e.checked = i;
        }
      }
    };
    e[On] = r, _n(r), Is();
  }
}
function qe(e, t, r, a) {
  var i = mu(e);
  if (!(de && (i[t] = Ra(e, t), t === "src" || t === "srcset" || t === "href" && Oi(e) === bu))) {
    var s = i[t];
    s !== (i[t] = r) && (r == null ? Ca(e, t) : typeof r != "string" && Eu(e).has(t) ? e[t] = r : de && (typeof r == "number" || typeof r == "boolean") && s === String(r) || tl(e, t, r));
  }
}
function mu(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[ds] ??= {
      [pu]: Oi(e).includes("-"),
      [gu]: e.namespaceURI === Tl
    }
  );
}
var rs = /* @__PURE__ */ new Map();
function Eu(e) {
  var t = Ra(e, "is"), r = t || Oi(e), a = rs.get(r);
  if (a) return a;
  a = /* @__PURE__ */ new Set(), (!customElements || !(t || r.includes("-")) || customElements.get(t || r.toLowerCase())) && rs.set(r, a);
  for (var i, s = e, l = Element.prototype; l !== s; ) {
    i = Dl(s);
    for (var o in i)
      i[o].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      o !== "innerHTML" && o !== "textContent" && o !== "innerText" && a.add(o);
    s = hi(s);
  }
  return a;
}
function sr(e, t, r = t) {
  var a = /* @__PURE__ */ new WeakSet();
  Ri(e, "input", async (i) => {
    var s = i ? e.defaultValue : e.value;
    if (s = Ha(e) ? Ga(s) : s, r(s), Pe !== null && a.add(Pe), await No(), s !== (s = t())) {
      var l = e.selectionStart, o = e.selectionEnd, f = e.value.length;
      if (e.value = s ?? "", o !== null) {
        var u = e.value.length;
        l === o && o === f && u > f ? (e.selectionStart = u, e.selectionEnd = u) : (e.selectionStart = l, e.selectionEnd = Math.min(o, u));
      }
    }
  }), // If we are hydrating and the value has since changed,
  // then use the updated value from the input instead.
  (de && e.defaultValue !== e.value || // If defaultValue is set, then value == defaultValue
  // TODO Svelte 6: remove input.value check and set to empty string?
  ka(t) == null && e.value) && (r(Ha(e) ? Ga(e.value) : e.value), Pe !== null && a.add(Pe)), xa(() => {
    var i = t();
    e === document.activeElement && a.has(
      /** @type {Batch} */
      pt
    ) || Ha(e) && i === Ga(e.value) || e.type === "date" && !i && !e.value || i !== e.value && (e.value = i ?? "");
  });
}
const Ua = /* @__PURE__ */ new Set();
function wu(e, t, r, a, i = a) {
  var s = r.getAttribute("type") === "checkbox", l = e;
  let o = !1;
  if (t !== null)
    for (var f of t)
      l = l[f] ??= [];
  l.push(r), Ri(
    r,
    "change",
    () => {
      var u = r.__value;
      s && (u = ns(l, u, r.checked)), i(u);
    },
    // TODO better default value handling
    () => i(s ? [] : null)
  ), xa(() => {
    var u = a();
    if (de && r.defaultChecked !== r.checked) {
      o = !0;
      return;
    }
    s ? (u = u || [], r.checked = u.includes(r.__value)) : r.checked = Fi(r.__value, u);
  }), wi(() => {
    var u = l.indexOf(r);
    u !== -1 && l.splice(u, 1);
  }), Ua.has(l) || (Ua.add(l), _n(() => {
    l.sort((u, d) => u.compareDocumentPosition(d) === 4 ? -1 : 1), Ua.delete(l);
  })), _n(() => {
    if (o) {
      var u;
      if (s)
        u = ns(l, u, r.checked);
      else {
        var d = l.find((g) => g.checked);
        u = d?.__value;
      }
      i(u);
    }
  });
}
function ns(e, t, r) {
  for (var a = /* @__PURE__ */ new Set(), i = 0; i < e.length; i += 1)
    e[i].checked && a.add(e[i].__value);
  return r || a.delete(t), Array.from(a);
}
function Ha(e) {
  var t = e.type;
  return t === "number" || t === "range";
}
function Ga(e) {
  return e === "" ? null : +e;
}
function qa(e, t) {
  return e === t || e?.[fn] === t;
}
function xu(e = Ei(), t, r, a) {
  var i = (
    /** @type {ComponentContext} */
    Tt.r
  ), s = (
    /** @type {Effect} */
    Ne
  );
  return xi(() => {
    var l, o;
    return xa(() => {
      l = o, o = [], ka(() => {
        qa(r(...o), e) || (t(e, ...o), l && qa(r(...l), e) && t(null, ...l));
      });
    }), () => {
      let f = s;
      for (; f !== i && f.parent !== null && f.parent.f & 33554432; )
        f = f.parent;
      const u = () => {
        o && qa(r(...o), e) && t(null, ...o);
      }, d = f.teardown;
      f.teardown = () => {
        u(), d?.();
      };
    };
  }), e;
}
function Qt(e, t, r, a) {
  var i = (
    /** @type {V} */
    a
  ), s = !0, l = () => (s && (s = !1, i = /** @type {V} */
  a), i), o;
  o = /** @type {V} */
  e[t], o === void 0 && a !== void 0 && (o = l());
  var f;
  f = () => {
    var g = (
      /** @type {V} */
      e[t]
    );
    return g === void 0 ? l() : (s = !0, g);
  };
  var u = /* @__PURE__ */ Ea(f), d = (
    /** @type {Effect} */
    Ne
  );
  return (
    /** @type {() => V} */
    (function(g, A) {
      if (arguments.length > 0) {
        const F = A ? n(u) : g;
        return h(u, F), i !== void 0 && (i = F), g;
      }
      return (d.f & 16384) !== 0 ? u.v : n(u);
    })
  );
}
function yu(e) {
  return new ku(e);
}
class ku {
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
    var r = /* @__PURE__ */ new Map(), a = (l, o) => {
      var f = /* @__PURE__ */ Rs(o, !1, !1);
      return r.set(l, f), f;
    };
    const i = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(l, o) {
          return n(r.get(o) ?? a(o, Reflect.get(l, o)));
        },
        has(l, o) {
          return o === ml ? !0 : (n(r.get(o) ?? a(o, Reflect.get(l, o))), Reflect.has(l, o));
        },
        set(l, o, f) {
          return h(r.get(o) ?? a(o, f), f), Reflect.set(l, o, f);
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
    this.#r = t.hydrate ? ru(t.component, s) : ol(t.component, s), (!t?.props?.$$host || t.sync === !1) && Ft(), this.#e = i.$$events;
    for (const l of Object.keys(this.#r))
      l === "$set" || l === "$destroy" || l === "$on" || Ln(this, l, {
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
      Object.assign(i, l);
    }, this.#r.$destroy = () => {
      au(this.#r);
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
    const a = (...i) => r.call(this, ...i);
    return this.#e[t].push(a), () => {
      this.#e[t] = this.#e[t].filter(
        /** @param {any} fn */
        (i) => i !== a
      );
    };
  }
  $destroy() {
    this.#r.$destroy();
  }
}
let vl;
typeof HTMLElement == "function" && (vl = class extends HTMLElement {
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
      const a = this.$$c.$on(e, t);
      this.$$l_u.set(t, a);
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
      const a = this.$$l_u.get(t);
      a && (a(), this.$$l_u.delete(t));
    }
  }
  async connectedCallback() {
    if (this.$$cn = !0, !this.$$c) {
      let t = function(i) {
        return (s) => {
          const l = el("slot");
          i !== "default" && (l.name = i), c(s, l);
        };
      };
      var e = t;
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const r = {}, a = Tu(this);
      for (const i of this.$$s)
        i in a && (i === "default" && !this.$$d.children ? (this.$$d.children = t(i), r.default = !0) : r[i] = t(i));
      for (const i of this.attributes) {
        const s = this.$$g_p(i.name);
        s in this.$$d || (this.$$d[s] = aa(s, i.value, this.$$p_d, "toProp"));
      }
      for (const i in this.$$p_d)
        !(i in this.$$d) && this[i] !== void 0 && (this.$$d[i] = this[i], delete this[i]);
      this.$$c = yu({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: r,
          $$host: this
        }
      }), this.$$me = ho(() => {
        xa(() => {
          this.$$r = !0;
          for (const i of sa(this.$$c)) {
            if (!this.$$p_d[i]?.reflect) continue;
            this.$$d[i] = this.$$c[i];
            const s = aa(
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
          const l = this.$$c.$on(i, s);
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
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = aa(e, r, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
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
    return sa(this.$$p_d).find(
      (t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e
    ) || e;
  }
});
function aa(e, t, r, a) {
  const i = r[e]?.type;
  if (t = i === "Boolean" && typeof t != "boolean" ? t != null : t, !a || !r[e])
    return t;
  if (a === "toAttribute")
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
function Tu(e) {
  const t = {};
  return e.childNodes.forEach((r) => {
    t[
      /** @type {Element} node */
      r.slot || "default"
    ] = !0;
  }), t;
}
function cl(e, t, r, a, i, s) {
  let l = class extends vl {
    constructor() {
      super(e, r, i), this.$$p_d = t;
    }
    static get observedAttributes() {
      return sa(t).map(
        (o) => (t[o].attribute || o).toLowerCase()
      );
    }
  };
  return sa(t).forEach((o) => {
    Ln(l.prototype, o, {
      get() {
        return this.$$c && o in this.$$c ? this.$$c[o] : this.$$d[o];
      },
      set(f) {
        f = aa(o, f, t), this.$$d[o] = f;
        var u = this.$$c;
        if (u) {
          var d = Ar(u, o)?.get;
          d ? u[o] = f : u.$set({ [o]: f });
        }
      }
    });
  }), a.forEach((o) => {
    Ln(l.prototype, o, {
      get() {
        return this.$$c?.[o];
      }
    });
  }), s && (l = s(l)), e.element = /** @type {any} */
  l, l;
}
class Xr extends Error {
  status;
  retryAfterMs;
  constructor(t, r, a) {
    super(r), this.status = t, this.retryAfterMs = a;
  }
}
const Ru = "nexos-unauthorized";
function Cu(e, t = Date.now()) {
  if (!e) return;
  const r = e.trim();
  if (/^\d+$/.test(r)) return Number(r) * 1e3;
  const a = Date.parse(r);
  return Number.isNaN(a) ? void 0 : Math.max(0, a - t);
}
function Nu(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) + (/[.!?]$/.test(e) ? "" : ".") : "";
}
const Au = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;
async function xr(e, t, r) {
  if (!Au.test(e) || !t.startsWith("/"))
    throw new Xr(0, "Die Adresse der Schnittstelle ist ungültig.");
  let a;
  try {
    a = await fetch(e + t, { method: "GET", credentials: "same-origin", signal: r });
  } catch (s) {
    throw r?.aborted ? s : new Xr(0, "Keine Verbindung zum Server.");
  }
  let i = null;
  try {
    i = await a.json();
  } catch {
  }
  if (!a.ok) {
    const s = a.status === 401 ? "Die Sitzung ist abgelaufen. Bitte neu anmelden." : a.status === 429 ? "Zu viele Anfragen. Die Werte werden gleich erneut geladen." : typeof i?.error == "string" && i.error ? i.error : `Fehler ${a.status}`, l = a.status === 429 ? Cu(a.headers.get("Retry-After")) : void 0;
    throw new Xr(a.status, Nu(s), l);
  }
  return i;
}
const _l = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
function Kr(e) {
  if (e == null || !Number.isFinite(e) || e < 0) return "–";
  const t = ["B", "KiB", "MiB", "GiB", "TiB"];
  let r = e, a = 0;
  for (; r >= 1024 && a < t.length - 1; )
    r /= 1024, a++;
  return `${a === 0 ? String(Math.round(r)) : _l.format(r)} ${t[a]}`;
}
function Ka(e) {
  return e == null || !Number.isFinite(e) ? "–" : `${_l.format(e)} %`;
}
function ia(e) {
  if (!e) return "–";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
}
function hl(e) {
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
function pl(e) {
  return e.publicPort ? `${e.ip ? e.ip + ":" : ""}${e.publicPort} → ${e.privatePort}/${e.type}` : `${e.privatePort}/${e.type}`;
}
const Du = "***";
function Su(e) {
  const t = e.indexOf("="), r = t < 0 ? e : e.slice(0, t), a = t < 0 ? "" : e.slice(t + 1);
  return { name: r, value: a, secret: a === Du };
}
function as(e) {
  return e == null || !Number.isFinite(e) ? 0 : Math.max(0, Math.min(100, e));
}
function Fu(e) {
  const t = e.split("@")[0].split("/").pop()?.split(":")[0] || "";
  return ["nginx", "httpd", "caddy", "traefik"].includes(t) ? "web" : ["redis", "postgres", "mysql", "mariadb", "mongo"].includes(t) ? "database" : ["jellyfin", "plex", "emby"].includes(t) ? "media" : "box";
}
function Ou(e, t, r) {
  const a = (e ?? []).filter((f) => f.type === "tcp" && f.publicPort && Number.isInteger(f.publicPort) && f.publicPort > 0 && f.publicPort <= 65535), i = /^(https?):([1-9][0-9]{0,4})$/.exec(t || "");
  if (t && !i) return;
  const s = i ? a.find((f) => f.publicPort === Number(i[2])) : [443, 80, 8443, 8080, 3e3, 8096].map((f) => a.find((u) => u.privatePort === f)).find(Boolean);
  if (!s) return;
  const l = i?.[1] ?? ([443, 8443].includes(s.privatePort) ? "https" : "http"), o = s.ip === "127.0.0.1" || s.ip === "::1";
  if (!(!o && !["0.0.0.0", "::", r].includes(s.ip || "")))
    return { local: o, url: l + "://" + (o ? "127.0.0.1" : r) + ":" + s.publicPort + "/" };
}
const Iu = () => ({
  setTimeout: (e, t) => globalThis.setTimeout(e, t),
  clearTimeout: (e) => globalThis.clearTimeout(e),
  isHidden: () => document.hidden,
  onVisibility: (e) => (document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e))
});
function $u(e) {
  const t = e?.status;
  return typeof t == "number" ? t : 0;
}
function Mu(e) {
  const t = e?.retryAfterMs;
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? t : void 0;
}
function zu(e) {
  const t = e.deps;
  let r = !1, a = !1, i, s = null;
  const l = () => {
    i !== void 0 && t.clearTimeout(i), i = void 0;
  }, o = (A) => {
    l(), !(r || t.isHidden()) && (i = t.setTimeout(() => {
      i = void 0, u();
    }, A));
  }, f = (A) => {
    r = !0, l(), g(), e.onstop(A);
  }, u = async () => {
    if (r || a || t.isHidden()) return;
    a = !0, s = new AbortController();
    const A = s, F = t.setTimeout(() => A.abort(), e.timeoutMs);
    let O = e.intervalMs;
    try {
      await e.request(A.signal);
    } catch (te) {
      if (r) return;
      const y = $u(te);
      if (y === 401 || y === 403) {
        e.onerror(te), f(y);
        return;
      }
      y === 429 && (O = Mu(te) ?? e.intervalMs), e.onerror(te);
    } finally {
      t.clearTimeout(F), a = !1, s === A && (s = null);
    }
    o(O);
  }, d = () => {
    r || (t.isHidden() ? l() : !a && i === void 0 && u());
  }, g = t.onVisibility(d);
  return u(), () => {
    r = !0, l(), s?.abort(), g();
  };
}
var ja = /* @__PURE__ */ p('<p class="muted" role="status">Lädt …</p>'), is = /* @__PURE__ */ p('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), Lu = /* @__PURE__ */ p('<span class="badge warn">Ja, voller Zugriff auf den Server</span>'), Pu = /* @__PURE__ */ p('<div class="meters"><div><div class="row"><span>Prozessor</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div> <div><div class="row"><span>Arbeitsspeicher</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div></div> <dl class="kv"><dt>Netzwerk empfangen</dt><dd> </dd> <dt>Netzwerk gesendet</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl> <p class="muted small">Wird alle 5 Sekunden aktualisiert.</p>', 1), Bu = /* @__PURE__ */ p('<p class="alert" role="alert"> </p>'), Vu = /* @__PURE__ */ p('<section class="panel"><h3>Auslastung</h3> <!></section>'), Yu = /* @__PURE__ */ p('<p class="muted">Keine Ports veröffentlicht.</p>'), Uu = /* @__PURE__ */ p('<li class="mono"> </li>'), ss = /* @__PURE__ */ p('<ul class="list"></ul>'), Hu = /* @__PURE__ */ p('<p class="muted">Mit keinem Netzwerk verbunden.</p>'), Gu = /* @__PURE__ */ p('<span class="mono muted"> </span>'), qu = /* @__PURE__ */ p("<li> <!></li>"), Ku = /* @__PURE__ */ p('<p class="muted">Keine Einhängungen.</p>'), ju = /* @__PURE__ */ p('<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td></tr>'), Wu = /* @__PURE__ */ p('<div class="table-wrap"><table><thead><tr><th>Art</th><th>Quelle</th><th>Ziel im Container</th><th>Zugriff</th></tr></thead><tbody></tbody></table></div>'), Zu = /* @__PURE__ */ p('<p class="muted">Keine Umgebungsvariablen gesetzt.</p>'), Ju = /* @__PURE__ */ p('<span class="badge muted">verborgen</span>'), Xu = /* @__PURE__ */ p('<dt class="mono"> </dt> <dd class="mono"> <!></dd>', 1), Qu = /* @__PURE__ */ p('<dl class="kv"></dl> <p class="muted small">Werte, die der Server als geheim erkennt, werden durch *** ersetzt.</p>', 1), ef = /* @__PURE__ */ p('<section class="panel"><h2 class="detail-title"> <span> </span></h2> <dl class="kv"><dt>Image</dt><dd> </dd> <dt>Kennung</dt><dd class="mono"> </dd> <dt>Erstellt</dt><dd> </dd> <dt>Neustart-Richtlinie</dt><dd> </dd> <dt>Netzwerkmodus</dt><dd> </dd> <dt>Privilegiert</dt><dd><!></dd></dl></section> <!> <section class="panel"><h3>Ports</h3> <!></section> <section class="panel"><h3>Netzwerke</h3> <!></section> <section class="panel"><h3>Einhängungen</h3> <!></section> <section class="panel"><h3>Grenzen</h3> <dl class="kv"><dt>Arbeitsspeicher</dt><dd> </dd> <dt>Prozessorkerne</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl></section> <section class="panel"><h3>Umgebungsvariablen</h3> <!></section>', 1), tf = /* @__PURE__ */ p('<p class="muted small">Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>'), rf = /* @__PURE__ */ p('<p class="muted">Das Protokoll ist leer.</p>'), nf = /* @__PURE__ */ p('<pre class="log" tabindex="0" aria-label="Protokoll des Containers"> </pre>'), af = /* @__PURE__ */ p("<!> <!>", 1), sf = /* @__PURE__ */ p('<div class="bar start"><button class="btn" type="button">← Zurück zur Liste</button> <button class="btn" type="button">Aktualisieren</button></div> <!> <!> <section class="panel"><div class="row"><h3>Protokoll</h3> <label class="tail">Letzte Zeilen <select><option>100</option><option>200</option><option>500</option><option>1000</option></select></label></div> <!></section>', 1);
function gl(e, t) {
  bi(t, !0);
  let r = Qt(t, "apiBase"), a = Qt(t, "id"), i = Qt(t, "onback"), s = Qt(t, "onunauthorized", 7, () => {
  }), l = /* @__PURE__ */ L(null), o = /* @__PURE__ */ L("loading"), f = /* @__PURE__ */ L(""), u = /* @__PURE__ */ L(0), d = /* @__PURE__ */ L(null), g = /* @__PURE__ */ L(""), A = /* @__PURE__ */ L(200), F = /* @__PURE__ */ L(null), O = /* @__PURE__ */ L("loading"), te = /* @__PURE__ */ L(""), y = /* @__PURE__ */ L(0), X = /* @__PURE__ */ L(void 0);
  Sr(() => {
    n(X)?.focus();
  });
  const P = (Y, Re) => (Y instanceof Xr && Y.status === 401 && s()(), Y instanceof Xr ? Y.message : Re);
  Sr(() => {
    const Y = r(), Re = a();
    n(u);
    const Xe = new AbortController();
    return h(o, "loading"), h(f, ""), xr(Y, `/containers/${encodeURIComponent(Re)}`, Xe.signal).then((He) => {
      h(l, He, !0), h(o, "ready");
    }).catch((He) => {
      Xe.signal.aborted || (h(f, P(He, "Der Container konnte nicht geladen werden."), !0), h(o, "error"));
    }), () => Xe.abort();
  }), Sr(() => {
    const Y = r(), Re = a();
    if (!(n(l)?.state === "running")) {
      h(d, null), h(g, "");
      return;
    }
    return zu({
      intervalMs: 5e3,
      timeoutMs: 4e3,
      deps: Iu(),
      request: async (He) => {
        h(d, await xr(Y, `/containers/${encodeURIComponent(Re)}/stats`, He), !0), h(g, "");
      },
      onerror: (He) => {
        h(g, P(He, "Die Auslastung konnte nicht geladen werden."), !0);
      },
      onstop: () => {
      }
    });
  }), Sr(() => {
    const Y = r(), Re = a(), Xe = n(A);
    n(y);
    const He = new AbortController();
    return h(O, "loading"), h(te, ""), xr(Y, `/containers/${encodeURIComponent(Re)}/logs?tail=${Xe}`, He.signal).then((wt) => {
      h(F, wt, !0), h(O, "ready");
    }).catch((wt) => {
      He.signal.aborted || (h(te, P(wt, "Das Protokoll konnte nicht geladen werden."), !0), h(O, "error"));
    }), () => He.abort();
  });
  const H = /* @__PURE__ */ Ge(() => n(l) ? hl(n(l).state) : null), V = /* @__PURE__ */ Ge(() => (n(l)?.env ?? []).map(Su)), Ve = (Y, Re) => !Y || Y <= 0 ? "unbegrenzt" : Re(Y);
  var Ke = {
    get apiBase() {
      return r();
    },
    set apiBase(Y) {
      r(Y), Ft();
    },
    get id() {
      return a();
    },
    set id(Y) {
      a(Y), Ft();
    },
    get onback() {
      return i();
    },
    set onback(Y) {
      i(Y), Ft();
    },
    get onunauthorized() {
      return s();
    },
    set onunauthorized(Y = () => {
    }) {
      s(Y), Ft();
    }
  }, Ue = sf(), he = Ce(Ue), ft = x(he);
  xu(ft, (Y) => h(X, Y), () => n(X));
  var st = v(ft, 2);
  b(he);
  var rt = v(he, 2);
  {
    var Mt = (Y) => {
      var Re = ja();
      c(Y, Re);
    }, Je = (Y) => {
      var Re = is(), Xe = x(Re), He = k(Xe, !0), wt = v(Xe, 2);
      b(Re), R(() => E(He, n(f))), ne("click", wt, () => lr(u)), c(Y, Re);
    };
    N(rt, (Y) => {
      n(o) === "loading" && !n(l) ? Y(Mt) : n(o) === "error" && Y(Je, 1);
    });
  }
  var Rt = v(rt, 2);
  {
    var Kt = (Y) => {
      var Re = ef(), Xe = Ce(Re), He = x(Xe), wt = x(He), pe = v(wt), Tr = k(pe, !0);
      b(He);
      var mr = v(He, 2), lt = v(x(mr)), zt = k(lt, !0), Lr = v(lt, 3), tn = k(Lr, !0), Rr = v(Lr, 3), En = k(Rr, !0), Pr = v(Rr, 3), jt = k(Pr, !0), wn = v(Pr, 3), vt = k(wn, !0), ar = v(wn, 3), Lt = x(ar);
      {
        var rn = (Q) => {
          var _ = Lu();
          c(Q, _);
        }, ir = (Q) => {
          var _ = on("Nein");
          c(Q, _);
        };
        N(Lt, (Q) => {
          n(l).privileged ? Q(rn) : Q(ir, -1);
        });
      }
      b(ar), b(mr), b(Xe);
      var Pt = v(Xe, 2);
      {
        var Zn = (Q) => {
          var _ = Vu(), w = v(x(_), 2);
          {
            var T = (m) => {
              var be = Pu(), Fe = Ce(be), je = x(Fe), Ze = x(je), ot = v(x(Ze)), nt = k(ot, !0);
              b(Ze);
              var we = v(Ze, 2), Ye = x(we);
              let at;
              b(we), b(je);
              var ct = v(je, 2), _t = x(ct), Vt = v(x(_t)), Dt = k(Vt);
              b(_t);
              var xt = v(_t, 2), yt = x(xt);
              let re;
              b(xt), b(ct), b(Fe);
              var ce = v(Fe, 2), Oe = v(x(ce)), it = k(Oe, !0), Qe = v(Oe, 3), Ae = k(Qe, !0), S = v(Qe, 3), C = k(S, !0);
              b(ce), Cr(2), R(
                (W, q, Z, K, ae, G, U, se, le) => {
                  E(nt, W), qe(we, "aria-label", q), at = ts(Ye, "", at, { width: Z }), E(Dt, `${K ?? ""}${ae ?? ""}`), qe(xt, "aria-label", G), re = ts(yt, "", re, { width: U }), E(it, se), E(Ae, le), E(C, n(d).pids);
                },
                [
                  () => Ka(n(d).cpuPercent),
                  () => "Prozessor " + Ka(n(d).cpuPercent),
                  () => as(n(d).cpuPercent) + "%",
                  () => Kr(n(d).memoryBytes),
                  () => n(d).memoryLimitBytes > 0 ? " von " + Kr(n(d).memoryLimitBytes) : "",
                  () => "Arbeitsspeicher " + Ka(n(d).memoryPercent),
                  () => as(n(d).memoryPercent) + "%",
                  () => Kr(n(d).networkRxBytes),
                  () => Kr(n(d).networkTxBytes)
                ]
              ), c(m, be);
            }, B = (m) => {
              var be = Bu(), Fe = k(be, !0);
              R(() => E(Fe, n(g))), c(m, be);
            }, I = (m) => {
              var be = ja();
              c(m, be);
            };
            N(w, (m) => {
              n(d) ? m(T) : n(g) ? m(B, 1) : m(I, -1);
            });
          }
          b(_), c(Q, _);
        };
        N(Pt, (Q) => {
          n(l).state === "running" && Q(Zn);
        });
      }
      var Wt = v(Pt, 2), Br = v(x(Wt), 2);
      {
        var gt = (Q) => {
          var _ = Yu();
          c(Q, _);
        }, Vr = (Q) => {
          var _ = ss();
          We(_, 21, () => n(l).ports ?? [], dt, (w, T) => {
            var B = Uu(), I = k(B, !0);
            R((m) => E(I, m), [() => pl(n(T))]), c(w, B);
          }), b(_), c(Q, _);
        };
        N(Br, (Q) => {
          (n(l).ports ?? []).length === 0 ? Q(gt) : Q(Vr, -1);
        });
      }
      b(Wt);
      var Bt = v(Wt, 2), ge = v(x(Bt), 2);
      {
        var Nt = (Q) => {
          var _ = Hu();
          c(Q, _);
        }, At = (Q) => {
          var _ = ss();
          We(_, 21, () => n(l).networks ?? [], dt, (w, T) => {
            var B = qu(), I = x(B, !0), m = v(I);
            {
              var be = (Fe) => {
                var je = Gu(), Ze = k(je);
                R(() => E(Ze, `(${n(T).ip ?? ""})`)), c(Fe, je);
              };
              N(m, (Fe) => {
                n(T).ip && Fe(be);
              });
            }
            b(B), R(() => E(I, n(T).name)), c(w, B);
          }), b(_), c(Q, _);
        };
        N(ge, (Q) => {
          (n(l).networks ?? []).length === 0 ? Q(Nt) : Q(At, -1);
        });
      }
      b(Bt);
      var nn = v(Bt, 2), Yr = v(x(nn), 2);
      {
        var Ur = (Q) => {
          var _ = Ku();
          c(Q, _);
        }, xn = (Q) => {
          var _ = Wu(), w = x(_), T = v(x(w));
          We(T, 21, () => n(l).mounts ?? [], dt, (B, I) => {
            var m = ju(), be = x(m), Fe = k(be, !0), je = v(be), Ze = k(je, !0), ot = v(je), nt = k(ot, !0), we = v(ot), Ye = k(we, !0);
            b(m), R(() => {
              E(Fe, n(I).type), E(Ze, n(I).name || n(I).source), E(nt, n(I).destination), E(Ye, n(I).rw ? "Lesen und Schreiben" : "Nur lesen");
            }), c(B, m);
          }), b(T), b(w), b(_), c(Q, _);
        };
        N(Yr, (Q) => {
          (n(l).mounts ?? []).length === 0 ? Q(Ur) : Q(xn, -1);
        });
      }
      b(nn);
      var Hr = v(nn, 2), an = v(x(Hr), 2), yn = v(x(an)), sn = k(yn, !0), kn = v(yn, 3), Aa = k(kn, !0), Da = v(kn, 3), Sa = k(Da, !0);
      b(an), b(Hr);
      var Tn = v(Hr, 2), Fa = v(x(Tn), 2);
      {
        var Oa = (Q) => {
          var _ = Zu();
          c(Q, _);
        }, Ia = (Q) => {
          var _ = Qu(), w = Ce(_);
          We(w, 21, () => n(V), dt, (T, B) => {
            var I = Xu(), m = Ce(I), be = k(m, !0), Fe = v(m, 2), je = x(Fe, !0), Ze = v(je);
            {
              var ot = (nt) => {
                var we = Ju();
                c(nt, we);
              };
              N(Ze, (nt) => {
                n(B).secret && nt(ot);
              });
            }
            b(Fe), R(() => {
              E(be, n(B).name), E(je, n(B).value);
            }), c(T, I);
          }), b(w), Cr(2), c(Q, _);
        };
        N(Fa, (Q) => {
          n(V).length === 0 ? Q(Oa) : Q(Ia, -1);
        });
      }
      b(Tn), R(
        (Q, _, w, T) => {
          E(wt, `${n(l).name ?? ""} `), qr(pe, 1, `badge ${n(H).tone ?? ""}`), E(Tr, n(H).label), E(zt, n(l).image), E(tn, n(l).id), E(En, Q), E(jt, n(l).restartPolicy || "keine"), E(vt, n(l).networkMode || "–"), E(sn, _), E(Aa, w), E(Sa, T);
        },
        [
          () => ia(n(l).created),
          () => Ve(n(l).limits?.memoryBytes, Kr),
          () => Ve(n(l).limits?.cpus, (Q) => String(Q).replace(".", ",")),
          () => Ve(n(l).limits?.pidsLimit, String)
        ]
      ), c(Y, Re);
    };
    N(Rt, (Y) => {
      n(l) && n(H) && Y(Kt);
    });
  }
  var pr = v(Rt, 2), en = x(pr), Wn = v(x(en), 2), nr = v(x(Wn)), gr = x(nr);
  gr.value = gr.__value = 100;
  var Et = v(gr);
  Et.value = Et.__value = 200;
  var Ct = v(Et);
  Ct.value = Ct.__value = 500;
  var zr = v(Ct);
  zr.value = zr.__value = 1e3, b(nr), ra(nr), b(Wn), b(en);
  var br = v(en, 2);
  {
    var Na = (Y) => {
      var Re = ja();
      c(Y, Re);
    }, bn = (Y) => {
      var Re = is(), Xe = x(Re), He = k(Xe, !0), wt = v(Xe, 2);
      b(Re), R(() => E(He, n(te))), ne("click", wt, () => lr(y)), c(Y, Re);
    }, mn = (Y) => {
      var Re = af(), Xe = Ce(Re);
      {
        var He = (lt) => {
          var zt = tf();
          c(lt, zt);
        };
        N(Xe, (lt) => {
          n(F).truncated && lt(He);
        });
      }
      var wt = v(Xe, 2);
      {
        var pe = (lt) => {
          var zt = rf();
          c(lt, zt);
        }, Tr = /* @__PURE__ */ Ge(() => n(F).text.trim() === ""), mr = (lt) => {
          var zt = nf(), Lr = k(zt, !0);
          R(() => E(Lr, n(F).text)), c(lt, zt);
        };
        N(wt, (lt) => {
          n(Tr) ? lt(pe) : lt(mr, -1);
        });
      }
      c(Y, Re);
    };
    N(br, (Y) => {
      n(O) === "loading" && !n(F) ? Y(Na) : n(O) === "error" ? Y(bn, 1) : n(F) && Y(mn, 2);
    });
  }
  return b(pr), ne("click", ft, function(...Y) {
    i()?.apply(this, Y);
  }), ne("click", st, () => {
    lr(u), lr(y);
  }), na(nr, () => n(A), (Y) => h(A, Y)), c(e, Ue), mi(Ke);
}
sl(["click"]);
cl(gl, { apiBase: {}, id: {}, onback: {}, onunauthorized: {} }, [], [], { mode: "open" });
var lf = /* @__PURE__ */ hr('<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v5l4 2"></path>'), of = /* @__PURE__ */ hr('<path d="M12 2 21 7v10l-9 5-9-5V7zM8.5 16V8l7 8V8"></path>'), uf = /* @__PURE__ */ hr('<path d="M4 21 16 7M7 17l-1-6 7-8q7-3 7 4l-3 5h-4l1 2-4 3z"></path>'), ff = /* @__PURE__ */ hr('<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"></path>'), df = /* @__PURE__ */ hr('<path d="M9 14c-3 3-6 0-7-7C1 1 7 2 12 4 17 2 23 1 22 7c-1 6-3 10-7 7M9 9v9c0 5 7 5 7-1h-3V9M6 9h1m10 0h1"></path>'), vf = /* @__PURE__ */ hr('<circle cx="12" cy="12" r="10"></circle><ellipse cx="12" cy="12" rx="4" ry="10"></ellipse><path d="M2 12h20"></path>', 1), cf = /* @__PURE__ */ hr('<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"></path>', 1), _f = /* @__PURE__ */ hr('<circle cx="12" cy="12" r="10"></circle><path d="M10 7v10l7-5z"></path>', 1), hf = /* @__PURE__ */ hr('<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"></path>'), pf = /* @__PURE__ */ hr('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><!></svg>'), gf = /* @__PURE__ */ p("<button> </button>"), bf = /* @__PURE__ */ p('<div class="tagline"></div>'), mf = /* @__PURE__ */ p('<div class="small mono"> </div>'), Ef = /* @__PURE__ */ p('<p class="small mono"> </p> <p class="small muted"> </p> <!>', 1), wf = /* @__PURE__ */ p('<span class="muted small">WebUI · lokal</span>'), xf = /* @__PURE__ */ p('<a class="launch" target="_blank" rel="noopener noreferrer">WebUI öffnen ↗</a>'), yf = /* @__PURE__ */ p('<span class="badge">Update läuft …</span>'), kf = /* @__PURE__ */ p('<span class="badge">Prüfung läuft …</span>'), Tf = /* @__PURE__ */ p('<span class="badge bad">Update fehlgeschlagen</span>'), Rf = /* @__PURE__ */ p('<span class="badge bad">Prüfung fehlgeschlagen</span>'), Cf = /* @__PURE__ */ p('<button class="badge warn">Update verfügbar</button>'), Nf = /* @__PURE__ */ p('<span class="muted small">✓ Aktuell</span>'), Af = /* @__PURE__ */ p('<button class="plain">Anpassen</button>'), Df = /* @__PURE__ */ p('<button class="plain">Updates prüfen</button>'), Sf = /* @__PURE__ */ p('<div class="foot"><!> <!></div> <div class="tools"><!> <!> <button class="plain"> </button></div>', 1), Ff = /* @__PURE__ */ p('<div class="mono"> </div>'), Wa = /* @__PURE__ */ p("<div> </div>"), Of = /* @__PURE__ */ p('<button class="btn">Update vorbereiten</button>'), If = /* @__PURE__ */ p("<div> </div> <!>", 1), $f = /* @__PURE__ */ p('<div class="extra muted"><div> </div> <!> <!> <!></div>'), Mf = /* @__PURE__ */ p('<button class="btn">Wiederherstellen</button> <button class="btn danger">Sicherung entfernen</button>', 1), zf = /* @__PURE__ */ p('<button class="btn">Starten</button>'), Lf = /* @__PURE__ */ p('<button class="btn">Stoppen</button> <button class="btn">Neu starten</button>', 1), ls = /* @__PURE__ */ p('<button class="btn danger">Entfernen</button>'), Pf = /* @__PURE__ */ p('<!> <button class="btn">Bearbeiten</button> <!>', 1), Bf = /* @__PURE__ */ p('<span class="muted">In diesem Status sind keine Aktionen verfügbar.</span>'), Vf = /* @__PURE__ */ p('<div class="controls"><!></div>'), Yf = /* @__PURE__ */ p('<p class="small muted">Extern verwaltet · nur Anzeige</p>'), Uf = /* @__PURE__ */ p('<p>Der Container und seine interne Schreibschicht werden endgültig entfernt. Images, Volumes und Host-Ordner bleiben erhalten.</p> <label>Zum Bestätigen den Namen eingeben<input autocomplete="off"/></label>', 1), Hf = /* @__PURE__ */ p('<label>Freier Containername<input maxlength="63"/></label>'), Za = /* @__PURE__ */ p("<p> </p>"), Gf = /* @__PURE__ */ p("<!> <!> <p>Sichere gemeinsam genutzte App-Daten vor dem Wechsel.</p>", 1), qf = /* @__PURE__ */ p('<div class="confirm"><strong> </strong> <!> <div class="controls"><button class="btn">Abbrechen</button> <button> </button></div></div>'), os = /* @__PURE__ */ p("<!> <!> <!>", 1), Kf = /* @__PURE__ */ p('<section><div class="row"><div class="identity"><span class="symbol" aria-hidden="true"><!></span> <div><button class="link" type="button"> </button> <div class="muted subtitle"> </div></div></div> <span> </span></div> <!> <!> <!></section>'), jf = /* @__PURE__ */ p('<p class="muted"> </p>'), us = /* @__PURE__ */ p("<option> </option>"), Wf = /* @__PURE__ */ p('<select aria-label="Tag filtern"><option>Alle Tags</option><!></select>'), Zf = /* @__PURE__ */ p('<button class="btn">+ Ordner</button>'), Jf = /* @__PURE__ */ p('<button class="btn"> </button>'), Xf = /* @__PURE__ */ p('<button class="badge warn"> </button>'), Qf = /* @__PURE__ */ p('<div class="summary muted"><!> </div>'), Dn = /* @__PURE__ */ p('<p class="alert" role="alert"> </p>'), ed = /* @__PURE__ */ p('<button class="plain"> </button>'), td = /* @__PURE__ */ p('<span class="badge warn"> </span>'), rd = /* @__PURE__ */ p('<div class="groupbar"><button class="groupname"><span aria-hidden="true"> </span> <span class="muted"> </span> <!></button> <button class="plain">Bearbeiten</button></div>'), nd = /* @__PURE__ */ p('<h2 class="groupbar">Ohne Ordner <span class="muted"> </span></h2>'), ad = /* @__PURE__ */ p('<div class="tiles"><!></div>'), id = /* @__PURE__ */ p('<p class="muted">Noch leer. Über „Anpassen“ kannst du Container hier einordnen.</p>'), sd = /* @__PURE__ */ p("<!> <!>", 1), ld = /* @__PURE__ */ p('Keine passenden Container. <button class="btn">Filter löschen</button>', 1), Ja = /* @__PURE__ */ p('<section class="panel"><!></section>'), Xa = /* @__PURE__ */ p('<button type="button" class="btn"> </button>'), od = /* @__PURE__ */ p('<div class="picks"></div>'), ud = /* @__PURE__ */ p('<label>Ordnername<input maxlength="48" required=""/></label> <!>', 1), fd = /* @__PURE__ */ p('<p class="muted"> </p> <label>Anzeigename<input maxlength="64"/></label> <label>Ordner<select><option>Ohne Ordner</option><!></select></label> <label>Tags, mit Komma trennen<input placeholder="Privat, LAN, Test"/></label> <div class="picks"></div>', 1), dd = /* @__PURE__ */ p('<input type="search" aria-label="Auswahl durchsuchen" placeholder="Auswahl durchsuchen"/>'), vd = /* @__PURE__ */ p('<small class="muted"> </small>'), cd = /* @__PURE__ */ p('<label><input type="checkbox"/> <span> <!><!></span></label>'), _d = /* @__PURE__ */ p('<fieldset><legend> </legend> <!> <div class="members"></div></fieldset>'), hd = /* @__PURE__ */ p('<p class="muted">Beim Auflösen bleiben alle Container unter „Ohne Ordner“ erhalten.</p>'), pd = /* @__PURE__ */ p('<button type="button" class="btn danger"> </button>'), gd = /* @__PURE__ */ p('<dialog aria-labelledby="edit-title"><form><h2 id="edit-title"> </h2> <!> <label>Symbol<input maxlength="8" placeholder="Automatisch"/></label> <div class="picks"></div> <!> <!> <!> <div class="controls"><!> <button type="button" class="btn">Abbrechen</button> <button class="btn primary">Speichern</button></div></form></dialog>'), bd = /* @__PURE__ */ p('<div class="toolbar"><input type="search" aria-label="Container suchen" placeholder="Name, Image oder Tag suchen"/> <select aria-label="Status filtern"><option> </option><option> </option><option>Inaktiv</option><option> </option></select> <!> <!> <!></div> <!> <!> <!> <!> <!>', 1), md = /* @__PURE__ */ p('<p class="muted" role="status">Status wird geladen …</p>'), Ed = /* @__PURE__ */ p('<dl class="kv"><dt>Dienst</dt> <dd role="status"><span> </span></dd> <dt>Engine-Version</dt><dd> </dd> <dt>Docker-Socket</dt><dd class="mono"> </dd> <dt>Plugin-Version</dt><dd> </dd></dl>'), wd = /* @__PURE__ */ p('<section class="panel"><h2>Docker auf diesem Server</h2> <dl class="kv"><dt>Name</dt><dd> </dd> <dt>Version</dt><dd> </dd> <dt>Speichertreiber</dt><dd> </dd> <dt>Datenverzeichnis</dt><dd class="mono"> </dd> <dt>Container gesamt</dt><dd> </dd></dl></section>'), xd = /* @__PURE__ */ p('<section class="panel" aria-label="Docker-Status"><div class="bar"><h2>Docker-Engine</h2> <button class="btn" type="button"> </button></div> <!></section> <!>', 1), yd = /* @__PURE__ */ p('<button class="tab"> </button>'), kd = /* @__PURE__ */ p('<button class="tab">Container & Updates</button>'), Td = /* @__PURE__ */ p('<div class="submenu"><!> <!></div>'), Rd = /* @__PURE__ */ p('<p class="muted" role="status">Lädt …</p>'), Cd = /* @__PURE__ */ p('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), Nd = /* @__PURE__ */ p('<p class="badge ok" role="status"> </p>'), Ad = /* @__PURE__ */ p('<section class="panel"><h2>Frühere Containerstände</h2> <p class="muted">Die Sicherung enthält den alten Container. Eingebundene Ordner und Volumes werden gemeinsam genutzt. Änderungen an diesen Daten lassen sich hier nicht rückgängig machen.</p></section> <!>', 1), Dd = /* @__PURE__ */ p('<p class="muted">Keine Images vorhanden.</p>'), Sd = /* @__PURE__ */ p('<span class="muted">ohne Bezeichnung</span>'), Fd = /* @__PURE__ */ p('<span class="badge ok">In Benutzung</span>'), Od = /* @__PURE__ */ p('<span class="badge muted">Ungenutzt</span>'), Id = /* @__PURE__ */ p('<tr><td><!><div class="mono muted"> </div></td><td> </td><td> </td><td><!></td></tr>'), $d = /* @__PURE__ */ p('<div class="table-wrap"><table><thead><tr><th>Bezeichnung</th><th>Größe</th><th>Erstellt</th><th>Verwendung</th></tr></thead><tbody></tbody></table></div>'), Md = /* @__PURE__ */ p('<div class="confirm"><label> <input/></label> <button class="btn">Abbrechen</button> <button class="btn danger">Entfernen bestätigen</button></div>'), zd = /* @__PURE__ */ p('<p role="status"> </p>'), Ld = /* @__PURE__ */ p('<h2>Eigenes Bridge-Netzwerk</h2> <p class="muted">Container im selben Netz erreichen sich über ihren Docker-Namen. Neue Ports werden dadurch nicht veröffentlicht.</p> <form class="controls"><label>nx-<input aria-label="Netzwerkname" required="" maxlength="44" placeholder="medien"/></label> <button class="btn">Netzwerk erstellen</button></form> <!> <!> <!>', 1), Pd = /* @__PURE__ */ p('<p class="muted">Keine Netzwerke vorhanden.</p>'), Bd = /* @__PURE__ */ p('<span class="muted"> </span>'), Vd = /* @__PURE__ */ p("<div> <!></div>"), Yd = /* @__PURE__ */ p('<span class="muted">keine</span>'), Ud = /* @__PURE__ */ p('<tr><td> <div class="mono muted"> </div></td><td> <!></td><td class="mono"></td><td></td></tr>'), Hd = /* @__PURE__ */ p('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Adressbereich</th><th>Container</th></tr></thead><tbody></tbody></table></div>'), Gd = /* @__PURE__ */ p('<section class="panel"><!> <!></section>'), qd = /* @__PURE__ */ p('<p class="muted">Keine Volumes vorhanden.</p>'), Kd = /* @__PURE__ */ p('<tr><td class="mono"> </td><td> </td><td class="mono"> </td><td> </td><td> </td></tr>'), jd = /* @__PURE__ */ p('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Pfad auf dem Server</th><th>Größe</th><th>Erstellt</th></tr></thead><tbody></tbody></table></div>'), Wd = /* @__PURE__ */ p('<div class="bar"><div class="tabs" role="group" aria-label="Bereiche von Docker"><button>Container</button> <button> </button> <!></div> <button class="btn" type="button"> </button></div> <div class="content"><!></div>', 1);
function Zd(e, t) {
  bi(t, !0);
  const r = [], a = (_, w = bs) => {
    var T = Nn(), B = Ce(T);
    We(
      B,
      17,
      w,
      (I) => I.idFull || I.id,
      (I, m) => {
        const be = /* @__PURE__ */ Ge(() => Et(n(m).name)), Fe = /* @__PURE__ */ Ge(() => hl(n(m).state)), je = /* @__PURE__ */ Ge(() => n(m).state === "exited" || n(m).state === "created"), Ze = /* @__PURE__ */ Ge(() => n(m).state === "running" && !n(m).backup ? Ou(n(m).ports, n(m).webUI, location.hostname) : void 0), ot = /* @__PURE__ */ Ge(() => Fu(n(m).image)), nt = /* @__PURE__ */ Ge(() => n(m).image.split("@")[0].split("/").pop()?.split(":")[0]);
        var we = Kf();
        let Ye;
        var at = x(we), ct = x(at), _t = x(ct), Vt = x(_t);
        {
          var Dt = (G) => {
            var U = on();
            R(() => E(U, n(be).icon)), c(G, U);
          }, xt = (G) => {
            var U = pf(), se = x(U);
            {
              var le = (M) => {
                var $ = lf();
                c(M, $);
              }, xe = (M) => {
                var $ = of();
                c(M, $);
              }, Ie = (M) => {
                var $ = uf();
                c(M, $);
              }, J = (M) => {
                var $ = ff();
                c(M, $);
              }, ve = (M) => {
                var $ = df();
                c(M, $);
              }, Te = (M) => {
                var $ = vf();
                Cr(2), c(M, $);
              }, ue = (M) => {
                var $ = cf();
                Cr(), c(M, $);
              }, oe = (M) => {
                var $ = _f();
                Cr(), c(M, $);
              }, fe = (M) => {
                var $ = hf();
                c(M, $);
              };
              N(se, (M) => {
                n(m).backup ? M(le) : n(nt) === "nginx" ? M(xe, 1) : n(nt) === "httpd" ? M(Ie, 2) : n(nt) === "redis" ? M(J, 3) : n(nt) === "postgres" ? M(ve, 4) : n(ot) === "web" ? M(Te, 5) : n(ot) === "database" ? M(ue, 6) : n(ot) === "media" ? M(oe, 7) : M(fe, -1);
              });
            }
            b(U), c(G, U);
          };
          N(Vt, (G) => {
            n(be).icon && !n(m).backup ? G(Dt) : G(xt, -1);
          });
        }
        b(_t);
        var yt = v(_t, 2), re = x(yt), ce = k(re, !0), Oe = v(re, 2), it = k(Oe, !0);
        b(yt), b(ct);
        var Qe = v(ct, 2), Ae = k(Qe, !0);
        b(at);
        var S = v(at, 2);
        {
          var C = (G) => {
            var U = bf();
            We(U, 21, () => n(be).tags, dt, (se, le) => {
              var xe = gf(), Ie = k(xe);
              R(() => {
                qe(xe, "aria-pressed", n(V) === n(le)), E(Ie, `#${n(le) ?? ""}`);
              }), ne("click", xe, () => h(V, n(V) === n(le) ? "" : n(le), !0)), c(se, xe);
            }), b(U), c(G, U);
          };
          N(S, (G) => {
            !n(m).backup && n(be).tags.length && G(C);
          });
        }
        var W = v(S, 2);
        {
          var q = (G) => {
            var U = Ef(), se = Ce(U), le = k(se), xe = v(se, 2), Ie = k(xe, !0), J = v(xe, 2);
            We(J, 17, () => n(m).mounts ?? [], dt, (ve, Te) => {
              var ue = mf(), oe = k(ue);
              R(() => E(oe, `${(n(Te).name || n(Te).source) ?? ""} → ${n(Te).destination ?? ""}`)), c(ve, ue);
            }), R(
              (ve) => {
                E(le, `${n(m).name ?? ""} · Container erstellt ${ve ?? ""}`), E(Ie, n(m).original ? "Ursprüngliche Neustartregel · " + n(m).originalPolicy : "Ältere Sicherung ohne ursprünglichen Namen und Neustartregel.");
              },
              [() => ia(n(m).created)]
            ), c(G, U);
          }, Z = (G) => {
            var U = Sf(), se = Ce(U), le = x(se);
            {
              var xe = (D) => {
                var z = wf();
                R(() => qe(z, "title", n(Ze).url)), c(D, z);
              }, Ie = (D) => {
                var z = xf();
                R(() => qe(z, "href", n(Ze).url)), c(D, z);
              };
              N(le, (D) => {
                n(Ze)?.local ? D(xe) : n(Ze) && D(Ie, 1);
              });
            }
            var J = v(le, 2);
            {
              var ve = (D) => {
                const z = /* @__PURE__ */ Ge(() => n(pe)?.results[n(m).idFull]);
                var j = Nn(), me = Ce(j);
                {
                  var $e = (ee) => {
                    var Le = yf();
                    c(ee, Le);
                  }, Me = (ee) => {
                    var Le = kf();
                    c(ee, Le);
                  }, ze = (ee) => {
                    var Le = Tf();
                    c(ee, Le);
                  }, Se = (ee) => {
                    var Le = Rf();
                    c(ee, Le);
                  }, ye = (ee) => {
                    var Le = Cf();
                    R(() => Le.disabled = n(ge) || !!n(pe)?.installing), ne("click", Le, () => Ur(n(m), "update")), c(ee, Le);
                  }, ie = /* @__PURE__ */ Ge(() => Rr(n(z))), ke = (ee) => {
                    var Le = Nf();
                    R((ut) => qe(Le, "title", ut), [() => En(n(z).checked)]), c(ee, Le);
                  };
                  N(me, (ee) => {
                    n(pe)?.installing === n(m).idFull ? ee($e) : n(pe)?.busy && (!n(pe).only || n(pe).only === n(m).idFull) ? ee(Me, 1) : n(pe)?.failed?.[n(m).idFull] ? ee(ze, 2) : n(z)?.error ? ee(Se, 3) : n(ie) ? ee(ye, 4) : n(z) && ee(ke, 5);
                  });
                }
                c(D, j);
              };
              N(J, (D) => {
                u() && n(m).managed && D(ve);
              });
            }
            b(se);
            var Te = v(se, 2), ue = x(Te);
            {
              var oe = (D) => {
                var z = Af();
                R(() => {
                  z.disabled = n(y), qe(z, "aria-label", "Anpassen " + n(m).name);
                }), ne("click", z, () => bn("card", n(m).name)), c(D, z);
              };
              N(ue, (D) => {
                n(te) && D(oe);
              });
            }
            var fe = v(ue, 2);
            {
              var M = (D) => {
                var z = Df();
                R(() => {
                  z.disabled = n(ge) || n(Tr) || n(pe)?.busy || n(pe)?.installing === n(m).idFull, qe(z, "aria-label", "Updates prüfen für " + n(m).name);
                }), ne("click", z, () => Pr(n(m).idFull)), c(D, z);
              };
              N(fe, (D) => {
                u() && n(m).managed && D(M);
              });
            }
            var $ = v(fe, 2), De = k($);
            b(Te), R(() => {
              qe($, "aria-label", "Aktionen " + n(m).name), qe($, "aria-expanded", n(gr) === n(m).idFull), $.disabled = n(ge), E(De, `Aktionen ${n(gr) === n(m).idFull ? "▴" : "▾"}`);
            }), ne("click", $, () => {
              h(gt, void 0), h(gr, n(gr) === n(m).idFull ? "" : n(m).idFull, !0);
            }), c(G, U);
          };
          N(W, (G) => {
            n(m).backup ? G(q) : G(Z, -1);
          });
        }
        var K = v(W, 2);
        {
          var ae = (G) => {
            var U = os(), se = Ce(U);
            {
              var le = (ue) => {
                var oe = $f(), fe = x(oe), M = k(fe, !0), $ = v(fe, 2);
                We(
                  $,
                  17,
                  () => n(m).ports ?? [],
                  dt,
                  (j, me) => {
                    var $e = Ff(), Me = k($e, !0);
                    R((ze) => E(Me, ze), [() => pl(n(me))]), c(j, $e);
                  },
                  (j) => {
                    Cr();
                    var me = on("Keine Ports");
                    c(j, me);
                  }
                );
                var De = v($, 2);
                We(De, 17, () => n(m).networks ?? [], dt, (j, me) => {
                  var $e = Wa(), Me = k($e);
                  R(() => E(Me, `${n(me).name ?? ""} · ${(n(me).ip || "–") ?? ""}`)), c(j, $e);
                });
                var D = v(De, 2);
                {
                  var z = (j) => {
                    const me = /* @__PURE__ */ Ge(() => n(pe)?.results[n(m).idFull]);
                    var $e = If(), Me = Ce($e), ze = k(Me, !0), Se = v(Me, 2);
                    {
                      var ye = (ke) => {
                        var ee = Of();
                        R(() => ee.disabled = n(ge) || n(pe)?.busy || !!n(pe)?.installing), ne("click", ee, () => Ur(n(m), "update")), c(ke, ee);
                      }, ie = /* @__PURE__ */ Ge(() => Rr(n(me)));
                      N(Se, (ke) => {
                        n(ie) && ke(ye);
                      });
                    }
                    R((ke) => E(ze, ke), [
                      () => n(me)?.error || (n(me) ? "Geprüft · " + En(n(me).checked) : "Noch nicht geprüft")
                    ]), c(j, $e);
                  };
                  N(D, (j) => {
                    u() && n(m).managed && j(z);
                  });
                }
                b(oe), R(() => E(M, n(m).status)), c(ue, oe);
              };
              N(se, (ue) => {
                n(m).backup || ue(le);
              });
            }
            var xe = v(se, 2);
            {
              var Ie = (ue) => {
                var oe = Vf(), fe = x(oe);
                {
                  var M = (D) => {
                    var z = Mf(), j = Ce(z), me = v(j, 2);
                    R(() => {
                      j.disabled = n(ge), me.disabled = n(ge);
                    }), ne("click", j, () => Yr(n(m), "restore")), ne("click", me, () => Yr(n(m), "discard")), c(D, z);
                  }, $ = (D) => {
                    var z = Pf(), j = Ce(z);
                    {
                      var me = (ye) => {
                        var ie = zf();
                        R(() => ie.disabled = n(ge)), ne("click", ie, () => Ur(n(m), "start")), c(ye, ie);
                      }, $e = (ye) => {
                        var ie = Lf(), ke = Ce(ie), ee = v(ke, 2);
                        R(() => {
                          ke.disabled = n(ge), ee.disabled = n(ge);
                        }), ne("click", ke, () => Yr(n(m), "stop")), ne("click", ee, () => Yr(n(m), "restart")), c(ye, ie);
                      };
                      N(j, (ye) => {
                        n(je) ? ye(me) : ye($e, -1);
                      });
                    }
                    var Me = v(j, 2), ze = v(Me, 2);
                    {
                      var Se = (ye) => {
                        var ie = ls();
                        R(() => ie.disabled = n(ge)), ne("click", ie, () => Yr(n(m), "remove")), c(ye, ie);
                      };
                      N(ze, (ye) => {
                        n(je) && ye(Se);
                      });
                    }
                    R(() => Me.disabled = n(ge)), ne("click", Me, () => Ur(n(m), "edit")), c(D, z);
                  }, De = (D) => {
                    var z = Bf();
                    c(D, z);
                  };
                  N(fe, (D) => {
                    n(m).backup && n(je) ? D(M) : !n(m).backup && (n(je) || n(m).state === "running") ? D($, 1) : D(De, -1);
                  });
                }
                b(oe), c(ue, oe);
              }, J = (ue) => {
                var oe = Yf();
                c(ue, oe);
              };
              N(xe, (ue) => {
                f() && n(m).managed && n(m).idFull ? ue(Ie) : f() && ue(J, 1);
              });
            }
            var ve = v(xe, 2);
            {
              var Te = (ue) => {
                const oe = /* @__PURE__ */ Ge(() => n(gt).action), fe = /* @__PURE__ */ Ge(() => n(oe) === "remove" || n(oe) === "discard");
                var M = qf(), $ = x(M), De = k($), D = v($, 2);
                {
                  var z = (ie) => {
                    var ke = Uf(), ee = v(Ce(ke), 2), Le = v(x(ee));
                    Jt(Le), b(ee), R(() => Le.disabled = n(ge)), sr(Le, () => n(Vr), (ut) => h(Vr, ut)), c(ie, ke);
                  }, j = (ie) => {
                    var ke = Gf(), ee = Ce(ke);
                    {
                      var Le = (ht) => {
                        var bt = Hf(), Er = v(x(bt));
                        Jt(Er), b(bt), R(() => Er.disabled = n(ge)), sr(Er, () => n(Bt), (Zt) => h(Bt, Zt)), c(ht, bt);
                      };
                      N(ee, (ht) => {
                        n(m).original || ht(Le);
                      });
                    }
                    var ut = v(ee, 2);
                    {
                      var Yt = (ht) => {
                        var bt = Za(), Er = k(bt);
                        R(() => E(Er, `Der aktuelle Container „${n(Bt) ?? ""}“ wird selbst zur Sicherung. ${n(gt).current.state === "running" ? "Kurze Unterbrechung beim Wechsel. Der alte Stand wird gestartet." : "Der wiederhergestellte Container bleibt gestoppt."}`)), c(ht, bt);
                      }, St = (ht) => {
                        var bt = Za(), Er = k(bt);
                        R(() => E(Er, `Der Container wird unter „${n(Bt) ?? ""}“ ohne sofortigen Start wiederhergestellt.`)), c(ht, bt);
                      };
                      N(ut, (ht) => {
                        n(gt).current ? ht(Yt) : ht(St, -1);
                      });
                    }
                    Cr(2), c(ie, ke);
                  }, me = (ie) => {
                    var ke = Za(), ee = k(ke);
                    R(() => E(ee, `Die Anwendung wird ${n(oe) === "restart" ? "kurz unterbrochen und neu gestartet" : "bis zum nächsten Start angehalten"}.`)), c(ie, ke);
                  };
                  N(D, (ie) => {
                    n(fe) ? ie(z) : n(oe) === "restore" ? ie(j, 1) : ie(me, -1);
                  });
                }
                var $e = v(D, 2), Me = x($e), ze = v(Me, 2);
                let Se;
                var ye = k(ze, !0);
                b($e), b(M), R(
                  (ie) => {
                    E(De, `${nn[n(oe)] ?? ""} · ${n(m).name ?? ""}`), Me.disabled = n(ge), Se = qr(ze, 1, "btn", null, Se, { danger: n(fe) }), ze.disabled = ie, E(ye, n(ge) ? "Bitte warten …" : nn[n(oe)] + " bestätigen");
                  },
                  [
                    () => n(ge) || n(fe) && n(Vr) !== n(m).name || n(oe) === "restore" && !n(Bt).trim()
                  ]
                ), ne("click", Me, () => h(gt, void 0)), ne("click", ze, () => Ur(n(m), n(oe))), c(ue, M);
              };
              N(ve, (ue) => {
                n(gt)?.id === n(m).idFull && ue(Te);
              });
            }
            c(G, U);
          };
          N(K, (G) => {
            (n(m).backup || n(gr) === n(m).idFull) && G(ae);
          });
        }
        b(we), R(
          (G) => {
            Ye = qr(we, 1, "panel app-row", null, Ye, { tile: !n(m).backup }), qe(we, "aria-label", n(m).name), re.disabled = n(ge), qe(re, "data-id", n(m).idFull || n(m).id), E(ce, n(m).original || n(be).alias || n(m).name), qe(Oe, "title", n(m).image), E(it, G), qr(Qe, 1, `badge ${n(Fe).tone ?? ""}`), qe(Qe, "title", n(m).status), E(Ae, n(Fe).label);
          },
          [
            () => n(be).alias ? n(m).name : n(pe)?.results[n(m).idFull]?.image?.replace("library/", "") || n(m).image.split("@")[0].replace("docker.io/library/", "")
          ]
        ), ne("click", re, () => Aa(n(m))), c(I, we);
      },
      (I) => {
        var m = jf(), be = k(m, !0);
        R(() => E(be, n(vt) === "backups" ? "Noch keine Sicherungen vorhanden." : "Keine Container vorhanden.")), c(I, m);
      }
    ), c(_, T);
  }, i = (_) => {
    var w = bd(), T = Ce(w), B = x(T);
    Jt(B);
    var I = v(B, 2), m = x(I), be = k(m);
    m.value = m.__value = "";
    var Fe = v(m), je = k(Fe);
    Fe.value = Fe.__value = "running";
    var Ze = v(Fe);
    Ze.value = Ze.__value = "other";
    var ot = v(Ze), nt = k(ot);
    ot.value = ot.__value = "updates", b(I), ra(I);
    var we = v(I, 2);
    {
      var Ye = (S) => {
        var C = Wf(), W = x(C);
        W.value = W.__value = "";
        var q = v(W);
        We(q, 17, () => n(zr), dt, (Z, K) => {
          var ae = us(), G = k(ae, !0), U = {};
          R(() => {
            E(G, n(K)), U !== (U = n(K)) && (ae.value = (ae.__value = U) ?? "");
          }), c(Z, ae);
        }), b(C), ra(C), na(C, () => n(V), (Z) => h(V, Z)), c(S, C);
      };
      N(we, (S) => {
        n(zr).length && S(Ye);
      });
    }
    var at = v(we, 2);
    {
      var ct = (S) => {
        var C = Zf();
        R(() => C.disabled = n(y)), ne("click", C, () => bn("folder")), c(S, C);
      };
      N(at, (S) => {
        n(te) && S(ct);
      });
    }
    var _t = v(at, 2);
    {
      var Vt = (S) => {
        var C = Jf(), W = k(C, !0);
        R(() => {
          C.disabled = n(ge) || n(Tr) || n(pe)?.busy || !n(Lr).length, E(W, n(pe)?.busy && !n(pe).only ? "Prüfung läuft …" : "Alle Updates prüfen");
        }), ne("click", C, () => Pr("")), c(S, C);
      };
      N(_t, (S) => {
        u() && S(Vt);
      });
    }
    b(T);
    var Dt = v(T, 2);
    {
      var xt = (S) => {
        var C = Qf(), W = x(C);
        {
          var q = (K) => {
            var ae = Xf(), G = k(ae);
            R(() => E(G, `${n(tn) ?? ""} ${n(tn) === 1 ? "Container-Update" : "Container-Updates"}`)), ne("click", ae, () => {
              h(H, "updates"), h(P, h(V, ""), !0);
            }), c(K, ae);
          };
          N(W, (K) => {
            n(tn) && K(q);
          });
        }
        var Z = v(W);
        b(C), R((K) => E(Z, ` ${K ?? ""}`), [
          () => n(pe)?.last ? "Letzte Gesamtprüfung · " + En(n(pe).last) : "Noch keine Gesamtprüfung"
        ]), c(S, C);
      };
      N(Dt, (S) => {
        u() && S(xt);
      });
    }
    var yt = v(Dt, 2);
    {
      var re = (S) => {
        var C = Dn(), W = k(C, !0);
        R(() => E(W, n(X) || n(mr) || n(pe)?.error)), c(S, C);
      };
      N(yt, (S) => {
        (n(X) || n(mr) || n(pe)?.error) && S(re);
      });
    }
    var ce = v(yt, 2);
    {
      var Oe = (S) => {
        var C = ed(), W = k(C, !0);
        R(() => {
          C.disabled = n(y), E(W, n(en) ? "Alle aufklappen" : "Alle zuklappen");
        }), ne("click", C, Wn), c(S, C);
      };
      N(ce, (S) => {
        n(O).folders.length > 1 && !n(br) && S(Oe);
      });
    }
    var it = v(ce, 2);
    We(
      it,
      17,
      () => n(Na),
      (S) => S.name,
      (S, C) => {
        var W = sd(), q = Ce(W);
        {
          var Z = (U) => {
            var se = rd(), le = x(se), xe = x(le), Ie = k(xe), J = v(xe), ve = v(J), Te = k(ve, !0), ue = v(ve, 2);
            {
              var oe = (M) => {
                var $ = td(), De = k($);
                R(() => E(De, `${n(C).count ?? ""} ${n(C).count === 1 ? "Update" : "Updates"}`)), c(M, $);
              };
              N(ue, (M) => {
                n(C).count && M(oe);
              });
            }
            b(le);
            var fe = v(le, 2);
            b(se), R(() => {
              le.disabled = n(y) || n(br), qe(le, "aria-expanded", !n(C).closed || n(br)), E(Ie, `${n(C).closed && !n(br) ? "▸" : "▾"} ${(n(C).icon || "📁") ?? ""}`), E(J, ` ${n(C).name ?? ""} `), E(Te, n(C).list.length), fe.disabled = n(y), qe(fe, "aria-label", "Ordner bearbeiten " + n(C).name);
            }), ne("click", le, () => Xe(n(C).name)), ne("click", fe, () => bn("folder", n(C).name)), c(U, se);
          }, K = (U) => {
            var se = nd(), le = v(x(se)), xe = k(le, !0);
            b(se), R(() => E(xe, n(C).list.length)), c(U, se);
          };
          N(q, (U) => {
            n(C).name ? U(Z) : n(O).folders.length && U(K, 1);
          });
        }
        var ae = v(q, 2);
        {
          var G = (U) => {
            var se = Nn(), le = Ce(se);
            {
              var xe = (J) => {
                var ve = ad(), Te = x(ve);
                a(Te, () => n(C).list), b(ve), c(J, ve);
              }, Ie = (J) => {
                var ve = id();
                c(J, ve);
              };
              N(le, (J) => {
                n(C).list.length ? J(xe) : J(Ie, -1);
              });
            }
            c(U, se);
          };
          N(ae, (U) => {
            (!n(C).closed || n(br)) && U(G);
          });
        }
        c(S, W);
      },
      (S) => {
        var C = Ja(), W = x(C);
        {
          var q = (K) => {
            var ae = ld(), G = v(Ce(ae));
            ne("click", G, () => h(P, h(V, h(H, ""), !0), !0)), c(K, ae);
          }, Z = (K) => {
            var ae = on("Keine Container vorhanden.");
            c(K, ae);
          };
          N(W, (K) => {
            n(br) ? K(q) : K(Z, -1);
          });
        }
        b(C), c(S, C);
      }
    );
    var Qe = v(it, 2);
    {
      var Ae = (S) => {
        var C = gd(), W = x(C), q = x(W), Z = k(q, !0), K = v(q, 2);
        {
          var ae = (D) => {
            var z = ud(), j = Ce(z), me = v(x(j));
            Jt(me), b(j);
            var $e = v(j, 2);
            {
              var Me = (ze) => {
                var Se = od();
                We(Se, 21, () => A, dt, (ye, ie) => {
                  var ke = Xa(), ee = k(ke);
                  R(() => E(ee, `${n(ie)[1] ?? ""} ${n(ie)[0] ?? ""}`)), ne("click", ke, () => {
                    h(Ue, n(ie)[0], !0), h(he, n(ie)[1], !0);
                  }), c(ye, ke);
                }), b(Se), c(ze, Se);
              };
              N($e, (ze) => {
                n(Ke) || ze(Me);
              });
            }
            sr(me, () => n(Ue), (ze) => h(Ue, ze)), c(D, z);
          }, G = (D) => {
            var z = fd(), j = Ce(z), me = k(j), $e = v(j, 2), Me = v(x($e));
            Jt(Me), b($e);
            var ze = v($e, 2), Se = v(x(ze)), ye = x(Se);
            ye.value = ye.__value = "";
            var ie = v(ye);
            We(ie, 17, () => n(O).folders, dt, (ut, Yt) => {
              var St = us(), ht = k(St), bt = {};
              R(() => {
                E(ht, `${n(Yt).icon ?? ""} ${n(Yt).name ?? ""}`), bt !== (bt = n(Yt).name) && (St.value = (St.__value = bt) ?? "");
              }), c(ut, St);
            }), b(Se), ra(Se), b(ze);
            var ke = v(ze, 2), ee = v(x(ke));
            Jt(ee), b(ke);
            var Le = v(ke, 2);
            We(Le, 21, () => n(zr).slice(0, 12), dt, (ut, Yt) => {
              var St = Xa(), ht = k(St, !0);
              R(() => E(ht, n(Yt))), ne("click", St, () => h(st, n(st) ? n(st) + ", " + n(Yt) : n(Yt), !0)), c(ut, St);
            }), b(Le), R(() => {
              E(me, `Docker-Name · ${n(Ke) ?? ""}`), qe(Me, "placeholder", n(Ke));
            }), sr(Me, () => n(Ue), (ut) => h(Ue, ut)), na(Se, () => n(ft), (ut) => h(ft, ut)), sr(ee, () => n(st), (ut) => h(st, ut)), c(D, z);
          };
          N(K, (D) => {
            n(Ve) === "folder" ? D(ae) : D(G, -1);
          });
        }
        var U = v(K, 2), se = v(x(U));
        Jt(se), b(U);
        var le = v(U, 2);
        We(le, 21, () => F, dt, (D, z) => {
          var j = Xa(), me = k(j, !0);
          R(() => {
            qe(j, "aria-pressed", n(he) === n(z)), E(me, n(z));
          }), ne("click", j, () => h(he, n(he) === n(z) ? "" : n(z), !0)), c(D, j);
        }), b(le);
        var xe = v(le, 2);
        {
          var Ie = (D) => {
            var z = _d(), j = x(z), me = k(j), $e = v(j, 2);
            {
              var Me = (Se) => {
                var ye = dd();
                Jt(ye), sr(ye, () => n(pr), (ie) => h(pr, ie)), c(Se, ye);
              };
              N($e, (Se) => {
                n(Ct).length > 8 && Se(Me);
              });
            }
            var ze = v($e, 2);
            We(ze, 21, () => n(Ct).filter((Se) => [Se.name, Et(Se.name).alias].join(" ").toLowerCase().includes(n(pr).trim().toLowerCase())), (Se) => Se.name, (Se, ye) => {
              const ie = /* @__PURE__ */ Ge(() => Et(n(ye).name));
              var ke = cd(), ee = x(ke);
              Jt(ee);
              var Le, ut = v(ee, 2), Yt = x(ut, !0), St = v(Yt);
              {
                var ht = (Zt) => {
                  var Rn = on();
                  R(() => E(Rn, `· ${n(ye).name ?? ""}`)), c(Zt, Rn);
                };
                N(St, (Zt) => {
                  n(ie).alias && Zt(ht);
                });
              }
              var bt = v(St);
              {
                var Er = (Zt) => {
                  var Rn = vd(), bl = k(Rn);
                  R(() => E(bl, `aus ${n(ie).folder ?? ""} verschieben`)), c(Zt, Rn);
                };
                N(bt, (Zt) => {
                  n(ie).folder && n(ie).folder !== n(Ke) && Zt(Er);
                });
              }
              b(ut), b(ke), R(() => {
                Le !== (Le = n(ye).name) && (ee.value = (ee.__value = Le) ?? ""), E(Yt, n(ie).alias || n(ye).name);
              }), wu(
                r,
                [],
                ee,
                () => (n(ye).name, n(Kt)),
                (Zt) => h(Kt, Zt)
              ), c(Se, ke);
            }), b(ze), b(z), R(() => E(me, `Container im Ordner (${n(Kt).length ?? ""})`)), c(D, z);
          };
          N(xe, (D) => {
            n(Ve) === "folder" && n(Ct).length && D(Ie);
          });
        }
        var J = v(xe, 2);
        {
          var ve = (D) => {
            var z = Dn(), j = k(z, !0);
            R(() => E(j, n(rt))), c(D, z);
          };
          N(J, (D) => {
            n(rt) && D(ve);
          });
        }
        var Te = v(J, 2);
        {
          var ue = (D) => {
            var z = hd();
            c(D, z);
          };
          N(Te, (D) => {
            n(Ke) && n(Ve) === "folder" && D(ue);
          });
        }
        var oe = v(Te, 2), fe = x(oe);
        {
          var M = (D) => {
            var z = pd(), j = k(z, !0);
            R(() => {
              z.disabled = n(y), E(j, n(Ve) === "card" ? "Zurücksetzen" : "Ordner auflösen");
            }), ne("click", z, () => Re(!0)), c(D, z);
          };
          N(fe, (D) => {
            n(Ke) && D(M);
          });
        }
        var $ = v(fe, 2), De = v($, 2);
        b(oe), b(W), b(C), vu(C, (D) => wt?.(D)), R(() => {
          E(Z, n(Ve) === "card" ? "Anzeige anpassen" : n(Ke) ? "Ordner bearbeiten" : "Ordner erstellen"), $.disabled = n(y), De.disabled = n(y);
        }), Pa("cancel", C, (D) => {
          n(y) ? D.preventDefault() : h(Ve, "");
        }), Pa("submit", W, (D) => {
          D.preventDefault(), Re();
        }), sr(se, () => n(he), (D) => h(he, D)), ne("click", $, () => h(Ve, "")), c(S, C);
      };
      N(Qe, (S) => {
        n(Ve) && S(Ae);
      });
    }
    R(
      (S) => {
        E(be, `Alle (${n(Ct).length ?? ""})`), E(je, `Laufend (${S ?? ""})`), E(nt, `Updates (${n(tn) ?? ""})`);
      },
      [
        () => n(Ct).filter((S) => S.state === "running").length
      ]
    ), sr(B, () => n(P), (S) => h(P, S)), na(I, () => n(H), (S) => h(H, S)), c(_, w);
  };
  let s = Qt(t, "layout"), l = Qt(t, "networkAction"), o = Qt(t, "manageList"), f = Qt(t, "containerAction"), u = Qt(t, "updateCheck"), d = Qt(t, "apiBase", 7, "/api/v1/plugins/docker"), g = Qt(t, "view", 7, "operation");
  const A = [
    ["Medien", "🎬"],
    ["Datenbanken", "🗄️"],
    ["Netzwerk", "🌐"],
    ["Smart Home", "🏠"],
    ["Sicherung", "💾"],
    ["Entwicklung", "🛠️"],
    ["Monitoring", "📈"],
    ["Cloud", "☁️"]
  ], F = [
    ...A.map((_) => _[1]),
    "📁",
    "🎧",
    "📷",
    "💬",
    "🔒",
    "🎮",
    "⚡",
    "📚"
  ];
  let O = /* @__PURE__ */ L(Ht({ revision: 0, folders: [], cards: {} })), te = /* @__PURE__ */ L(!1), y = /* @__PURE__ */ L(!1), X = /* @__PURE__ */ L(""), P = /* @__PURE__ */ L(""), H = /* @__PURE__ */ L(""), V = /* @__PURE__ */ L(""), Ve = /* @__PURE__ */ L(""), Ke = /* @__PURE__ */ L(""), Ue = /* @__PURE__ */ L(""), he = /* @__PURE__ */ L(""), ft = /* @__PURE__ */ L(""), st = /* @__PURE__ */ L(""), rt = /* @__PURE__ */ L(""), Mt = /* @__PURE__ */ L(""), Je = /* @__PURE__ */ L(void 0), Rt = /* @__PURE__ */ L(""), Kt = /* @__PURE__ */ L(Ht([])), pr = /* @__PURE__ */ L("");
  const en = /* @__PURE__ */ Ge(() => n(O).folders.length > 0 && n(O).folders.every((_) => _.closed));
  function Wn() {
    const _ = mn();
    for (const w of _.folders) w.closed = !n(en);
    Y(_);
  }
  let nr = /* @__PURE__ */ L(!1), gr = /* @__PURE__ */ L("");
  Sr(() => {
    const _ = s();
    if (!_ || g() === "settings") return;
    let w = !0;
    return _().then((T) => {
      w && (h(O, T, !0), h(te, !0));
    }).catch(() => {
      w && h(X, "Persönliche Ansicht nicht verfügbar. Bitte Seite neu laden.");
    }), () => {
      w = !1;
    };
  });
  function Et(_) {
    return Object.hasOwn(n(O).cards, _) ? n(O).cards[_] : { alias: "", icon: "", tags: [], folder: "" };
  }
  const Ct = /* @__PURE__ */ Ge(() => n(Br).filter((_) => !_.backup)), zr = /* @__PURE__ */ Ge(() => [...new Set(n(Ct).flatMap((_) => Et(_.name).tags))].sort()), br = /* @__PURE__ */ Ge(() => !!(n(P).trim() || n(H) || n(V))), Na = /* @__PURE__ */ Ge(() => {
    const _ = /* @__PURE__ */ new Map();
    for (const w of n(Ct)) {
      const T = Et(w.name);
      n(H) === "updates" && !Rr(n(pe)?.results[w.idFull]) || n(H) === "running" && w.state !== "running" || n(H) === "other" && w.state === "running" || n(V) && !T.tags.includes(n(V)) || [w.name, w.image, T.alias, T.folder, ...T.tags].join(" ").toLowerCase().includes(n(P).trim().toLowerCase()) && (_.has(T.folder) || _.set(T.folder, []), _.get(T.folder).push(w));
    }
    return [
      ...n(O).folders,
      { name: "", icon: "", closed: !1 }
    ].map((w) => {
      const T = _.get(w.name) ?? [];
      return T.sort((B, I) => (Et(B.name).alias || B.name).localeCompare(Et(I.name).alias || I.name, "de", { numeric: !0 })), {
        ...w,
        list: T,
        count: T.filter((B) => Rr(n(pe)?.results[B.idFull])).length
      };
    }).filter((w) => w.list.length || !n(br) && w.name);
  });
  function bn(_, w = "") {
    const T = Et(w), B = n(O).folders.find((I) => I.name === w);
    h(Ke, w, !0), h(Ve, _, !0), h(rt, ""), h(pr, ""), h(
      Kt,
      w && _ === "folder" ? n(Ct).filter((I) => Et(I.name).folder === w).map((I) => I.name) : [],
      !0
    ), h(Ue, _ === "card" ? T.alias : w, !0), h(he, _ === "card" ? T.icon : B?.icon ?? "", !0), h(st, T.tags.join(", "), !0), h(ft, T.folder, !0);
  }
  function mn() {
    return structuredClone(Wl(n(O)));
  }
  async function Y(_) {
    if (!(!s() || n(y))) {
      h(y, !0);
      try {
        h(O, await s()(_), !0), h(Ve, ""), h(X, ""), n(V) && !n(zr).includes(n(V)) && h(V, "");
      } catch (w) {
        const T = w instanceof Error ? w.message : "Speichern fehlgeschlagen.";
        n(Ve) ? h(rt, T, !0) : h(X, T, !0);
      } finally {
        h(y, !1);
      }
    }
  }
  function Re(_ = !1) {
    const w = mn(), T = n(Ue).trim();
    if (n(Ve) === "folder") {
      if (!_ && (!T || w.folders.some((I) => I.name !== n(Ke) && I.name.toLowerCase() === T.toLowerCase()))) {
        h(rt, "Bitte einen freien Ordnernamen wählen.");
        return;
      }
      const B = w.folders.findIndex((I) => I.name === n(Ke));
      if (B < 0) w.folders.push({ name: T, icon: n(he).trim(), closed: !1 });
      else {
        _ ? w.folders.splice(B, 1) : w.folders[B] = { ...w.folders[B], name: T, icon: n(he).trim() };
        for (const I of Object.values(w.cards)) I.folder === n(Ke) && (I.folder = _ ? "" : T);
      }
      if (!_) for (const I of n(Ct)) {
        const m = Et(I.name);
        n(Kt).includes(I.name) ? w.cards[I.name] = { ...m, folder: T } : n(Ke) && m.folder === n(Ke) && (w.cards[I.name].folder = "");
      }
    } else {
      const B = [
        ...new Set(n(st).split(",").map((I) => I.trim()).filter(Boolean))
      ];
      if (B.length > 12 || B.some((I) => I.length > 32)) {
        h(rt, "Maximal zwölf Tags mit je 32 Zeichen.");
        return;
      }
      _ || !(T || n(he).trim() || n(ft) || B.length) ? delete w.cards[n(Ke)] : w.cards[n(Ke)] = {
        alias: T,
        folder: n(ft),
        icon: n(he).trim(),
        tags: B
      };
    }
    Y(w);
  }
  function Xe(_) {
    const w = mn(), T = w.folders.find((B) => B.name === _);
    T && (T.closed = !T.closed, Y(w));
  }
  async function He(_) {
    if (!l() || n(ge)) return;
    h(ge, !0), h(Nt, h(At, ""), !0);
    const w = _?.name ?? "nx-" + n(Mt).trim();
    try {
      await l()(_ ? {
        action: "remove",
        name: w,
        id: _.idFull,
        confirm: n(Rt)
      } : { action: "create", name: w }), h(At, w + (_ ? " entfernt." : " erstellt.")), h(Mt, h(Rt, ""), !0), h(Je, void 0), lr(ir);
    } catch (T) {
      h(Nt, T instanceof Error ? T.message : "Netzwerk konnte nicht geändert werden.", !0);
    } finally {
      h(ge, !1);
    }
  }
  function wt(_) {
    _.showModal();
  }
  let pe = /* @__PURE__ */ L(void 0), Tr = /* @__PURE__ */ L(!1), mr = /* @__PURE__ */ L(""), lt = 0, zt;
  const Lr = /* @__PURE__ */ Ge(() => n(Br).filter((_) => _.managed && !_.backup)), tn = /* @__PURE__ */ Ge(() => n(Lr).filter((_) => Rr(n(pe)?.results[_.idFull])).length);
  function Rr(_) {
    return !!_?.latest && _.latest !== _.installed;
  }
  function En(_) {
    return new Date(_ * 1e3).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" });
  }
  async function Pr(_) {
    if (!u()) return;
    clearTimeout(zt);
    const w = ++lt;
    h(Tr, _ !== void 0);
    try {
      const T = await u()(_);
      if (w !== lt) return;
      n(pe)?.installing && !T.installing && lr(ir), h(pe, T, !0), h(mr, "");
    } catch (T) {
      w === lt && (h(mr, T instanceof Error ? T.message : "Prüfung fehlgeschlagen.", !0), h(pe, void 0));
    } finally {
      w === lt && (h(Tr, !1), zt = setTimeout(() => {
        Pr();
      }, n(pe)?.busy || n(pe)?.installing ? 1200 : 3e4));
    }
  }
  Sr(() => {
    if (n(ir), u() && n(vt) === "containers" && !n(ar))
      return Pr(), () => {
        lt++, clearTimeout(zt);
      };
  });
  let jt = /* @__PURE__ */ L(null);
  const wn = [
    { id: "containers", label: "Container" },
    { id: "backups", label: "Sicherungen" },
    { id: "images", label: "Images" },
    { id: "networks", label: "Netzwerke" },
    { id: "volumes", label: "Volumes" }
  ];
  let vt = /* @__PURE__ */ L("containers"), ar = /* @__PURE__ */ L(null), Lt = /* @__PURE__ */ L("loading"), rn = /* @__PURE__ */ L(""), ir = /* @__PURE__ */ L(0), Pt = /* @__PURE__ */ L(!1);
  const Zn = /* @__PURE__ */ new Set();
  let Wt = /* @__PURE__ */ L(null), Br = /* @__PURE__ */ L(Ht([])), gt = /* @__PURE__ */ L(void 0), Vr = /* @__PURE__ */ L(""), Bt = /* @__PURE__ */ L(""), ge = /* @__PURE__ */ L(!1), Nt = /* @__PURE__ */ L(""), At = /* @__PURE__ */ L("");
  const nn = {
    stop: "Stoppen",
    restart: "Neu starten",
    remove: "Entfernen",
    discard: "Sicherung entfernen",
    restore: "Wiederherstellen"
  };
  function Yr(_, w) {
    h(Nt, h(At, h(Vr, ""), !0), !0), h(Bt, _.original || "recovered-" + _.idFull.slice(0, 12), !0), h(
      gt,
      {
        id: _.idFull,
        action: w,
        current: n(Br).find((T) => T.name === _.original)
      },
      !0
    );
  }
  async function Ur(_, w) {
    if (!f() || n(ge)) return;
    h(Nt, h(At, ""), !0), h(ge, !0);
    const T = { id: _.idFull, name: _.name, state: _.state, action: w };
    w !== "start" && w !== "edit" && w !== "update" && (T.confirm = w === "remove" || w === "discard" ? n(Vr) : _.name), w === "restore" && (T.target = n(Bt), n(gt)?.current && (T.current = n(gt).current.idFull, T.currentState = n(gt).current.state));
    try {
      await f()(T), h(gt, void 0), w !== "edit" && w !== "update" && (h(
        At,
        w === "restore" ? "Wiederhergestellt als " + n(Bt) + "." : _.name + " · Aktion ausgeführt.",
        !0
      ), lr(ir));
    } catch (B) {
      h(Nt, B instanceof Error ? B.message : "Aktion fehlgeschlagen.", !0);
    } finally {
      h(ge, !1);
    }
  }
  let xn = /* @__PURE__ */ L(Ht([])), Hr = /* @__PURE__ */ L(Ht([])), an = /* @__PURE__ */ L(Ht([]));
  Sr(() => {
    const _ = g() === "settings" ? "settings" : n(vt), w = d();
    n(ir);
    const T = new AbortController();
    return Zn.has(_) ? h(Pt, !0) : h(Lt, "loading"), h(rn, ""), (async () => {
      try {
        _ === "settings" ? (h(jt, await xr(w, "/status", T.signal), !0), h(
          Wt,
          n(jt).reachable ? await xr(w, "/info", T.signal).catch(() => null) : null,
          !0
        )) : _ === "containers" || _ === "backups" ? h(Br, await xr(w, "/containers", T.signal) ?? [], !0) : _ === "images" ? h(xn, await xr(w, "/images", T.signal) ?? [], !0) : _ === "networks" ? h(Hr, await xr(w, "/networks", T.signal) ?? [], !0) : h(an, await xr(w, "/volumes", T.signal) ?? [], !0), Zn.add(_), h(Lt, "ready"), h(Pt, !1);
      } catch (B) {
        if (T.signal.aborted) return;
        h(Pt, !1), B instanceof Xr && B.status === 401 && yn(), h(rn, B instanceof Xr ? B.message : "Die Daten konnten nicht geladen werden.", !0), h(Lt, "error");
      }
    })(), () => T.abort();
  });
  function yn() {
    t.$$host.dispatchEvent(new CustomEvent(Ru, { bubbles: !0, composed: !0 }));
  }
  let sn = /* @__PURE__ */ L(null);
  function kn(_) {
    h(nr, !1), h(gt, void 0), h(At, h(Nt, ""), !0), h(Je, void 0), h(Rt, ""), h(vt, _, !0);
  }
  function Aa(_) {
    h(ar, _.idFull || _.id, !0), h(sn, n(ar), !0);
  }
  function Da() {
    h(ar, null);
  }
  Sr(() => {
    if (n(ar) !== null || n(sn) === null || n(Lt) !== "ready") return;
    const _ = n(sn), w = t.$$host.shadowRoot, T = Array.from(w?.querySelectorAll("button[data-id]") ?? []).find((B) => B.dataset.id === _);
    T && (T.focus(), h(sn, null));
  });
  var Sa = {
    get layout() {
      return s();
    },
    set layout(_) {
      s(_), Ft();
    },
    get networkAction() {
      return l();
    },
    set networkAction(_) {
      l(_), Ft();
    },
    get manageList() {
      return o();
    },
    set manageList(_) {
      o(_), Ft();
    },
    get containerAction() {
      return f();
    },
    set containerAction(_) {
      f(_), Ft();
    },
    get updateCheck() {
      return u();
    },
    set updateCheck(_) {
      u(_), Ft();
    },
    get apiBase() {
      return d();
    },
    set apiBase(_ = "/api/v1/plugins/docker") {
      d(_), Ft();
    },
    get view() {
      return g();
    },
    set view(_ = "operation") {
      g(_), Ft();
    }
  }, Tn = Nn(), Fa = Ce(Tn);
  {
    var Oa = (_) => {
      var w = xd(), T = Ce(w), B = x(T), I = v(x(B), 2), m = k(I, !0);
      b(B);
      var be = v(B, 2);
      {
        var Fe = (we) => {
          var Ye = md();
          c(we, Ye);
        }, je = (we) => {
          var Ye = Dn(), at = k(Ye, !0);
          R(() => E(at, n(rn))), c(we, Ye);
        }, Ze = (we) => {
          var Ye = Ed(), at = v(x(Ye), 2), ct = x(at);
          let _t;
          var Vt = k(ct, !0);
          b(at);
          var Dt = v(at, 3), xt = k(Dt, !0), yt = v(Dt, 3), re = k(yt, !0), ce = v(yt, 3), Oe = k(ce, !0);
          b(Ye), R(() => {
            _t = qr(ct, 1, "badge", null, _t, { ok: n(jt).reachable, warn: !n(jt).reachable }), E(Vt, n(jt).reachable ? "Erreichbar" : "Nicht erreichbar"), E(xt, n(jt).engineVersion || "Unbekannt"), E(re, n(jt).socket), E(Oe, n(jt).pluginVersion || "Unbekannt");
          }), c(we, Ye);
        };
        N(be, (we) => {
          n(Lt) === "loading" ? we(Fe) : n(Lt) === "error" ? we(je, 1) : n(jt) && we(Ze, 2);
        });
      }
      b(T);
      var ot = v(T, 2);
      {
        var nt = (we) => {
          var Ye = wd(), at = v(x(Ye), 2), ct = v(x(at)), _t = k(ct, !0), Vt = v(ct, 3), Dt = k(Vt, !0), xt = v(Vt, 3), yt = k(xt, !0), re = v(xt, 3), ce = k(re, !0), Oe = v(re, 3), it = k(Oe, !0);
          b(at), b(Ye), R(() => {
            E(_t, n(Wt).name), E(Dt, n(Wt).version), E(yt, n(Wt).storageDriver), E(ce, n(Wt).rootDir), E(it, n(Wt).containers.total);
          }), c(we, Ye);
        };
        N(ot, (we) => {
          n(Wt) && we(nt);
        });
      }
      R(() => {
        qe(T, "aria-busy", n(Pt)), I.disabled = n(Pt) || n(Lt) === "loading", E(m, n(Pt) ? "Aktualisiert …" : n(Lt) === "error" ? "Erneut versuchen" : "Aktualisieren");
      }), ne("click", I, () => lr(ir)), c(_, w);
    }, Ia = (_) => {
      gl(_, {
        get apiBase() {
          return d();
        },
        get id() {
          return n(ar);
        },
        onback: Da,
        onunauthorized: yn
      });
    }, Q = (_) => {
      var w = Wd(), T = Ce(w), B = x(T), I = x(B);
      let m;
      var be = v(I, 2);
      let Fe;
      var je = k(be), Ze = v(be, 2);
      {
        var ot = (re) => {
          var ce = Td(), Oe = x(ce);
          We(Oe, 17, () => wn.slice(1), dt, (Ae, S) => {
            var C = yd(), W = k(C, !0);
            R(() => {
              C.disabled = n(ge), E(W, n(S).label);
            }), ne("click", C, () => kn(n(S).id)), c(Ae, C);
          });
          var it = v(Oe, 2);
          {
            var Qe = (Ae) => {
              var S = kd();
              ne("click", S, () => o()?.()), c(Ae, S);
            };
            N(it, (Ae) => {
              o() && Ae(Qe);
            });
          }
          b(ce), c(re, ce);
        };
        N(Ze, (re) => {
          n(nr) && re(ot);
        });
      }
      b(B);
      var nt = v(B, 2), we = k(nt, !0);
      b(T);
      var Ye = v(T, 2), at = x(Ye);
      {
        var ct = (re) => {
          var ce = Rd();
          c(re, ce);
        }, _t = (re) => {
          var ce = Cd(), Oe = x(ce), it = k(Oe, !0), Qe = v(Oe, 2);
          b(ce), R(() => E(it, n(rn))), ne("click", Qe, () => lr(ir)), c(re, ce);
        }, Vt = (re) => {
          var ce = os(), Oe = Ce(ce);
          {
            var it = (q) => {
              var Z = Dn(), K = k(Z, !0);
              R(() => E(K, n(Nt))), c(q, Z);
            };
            N(Oe, (q) => {
              n(Nt) && q(it);
            });
          }
          var Qe = v(Oe, 2);
          {
            var Ae = (q) => {
              var Z = Nd(), K = k(Z, !0);
              R(() => E(K, n(At))), c(q, Z);
            };
            N(Qe, (q) => {
              n(At) && q(Ae);
            });
          }
          var S = v(Qe, 2);
          {
            var C = (q) => {
              var Z = Ad(), K = v(Ce(Z), 2);
              {
                let ae = /* @__PURE__ */ Ge(() => n(Br).filter((G) => G.backup));
                a(K, () => n(ae));
              }
              c(q, Z);
            }, W = (q) => {
              i(q);
            };
            N(S, (q) => {
              n(vt) === "backups" ? q(C) : q(W, -1);
            });
          }
          c(re, ce);
        }, Dt = (re) => {
          var ce = Ja(), Oe = x(ce);
          {
            var it = (Ae) => {
              var S = Dd();
              c(Ae, S);
            }, Qe = (Ae) => {
              var S = $d(), C = x(S), W = v(x(C));
              We(W, 21, () => n(xn), (q) => q.idFull || q.id, (q, Z) => {
                var K = Id(), ae = x(K), G = x(ae);
                {
                  var U = ($) => {
                    var De = Nn(), D = Ce(De);
                    We(D, 17, () => n(Z).tags ?? [], dt, (z, j, me, $e) => {
                      var Me = Wa(), ze = k(Me, !0);
                      R(() => E(ze, n(j))), c(z, Me);
                    }), c($, De);
                  }, se = ($) => {
                    var De = Sd();
                    c($, De);
                  };
                  N(G, ($) => {
                    (n(Z).tags ?? []).length > 0 ? $(U) : $(se, -1);
                  });
                }
                var le = v(G), xe = k(le, !0);
                b(ae);
                var Ie = v(ae), J = k(Ie, !0), ve = v(Ie), Te = k(ve, !0), ue = v(ve), oe = x(ue);
                {
                  var fe = ($) => {
                    var De = Fd();
                    c($, De);
                  }, M = ($) => {
                    var De = Od();
                    c($, De);
                  };
                  N(oe, ($) => {
                    n(Z).inUse ? $(fe) : $(M, -1);
                  });
                }
                b(ue), b(K), R(
                  ($, De) => {
                    E(xe, n(Z).id), E(J, $), E(Te, De);
                  },
                  [
                    () => Kr(n(Z).sizeBytes),
                    () => ia(n(Z).created)
                  ]
                ), c(q, K);
              }), b(W), b(C), b(S), c(Ae, S);
            };
            N(Oe, (Ae) => {
              n(xn).length === 0 ? Ae(it) : Ae(Qe, -1);
            });
          }
          b(ce), c(re, ce);
        }, xt = (re) => {
          var ce = Gd(), Oe = x(ce);
          {
            var it = (C) => {
              var W = Ld(), q = v(Ce(W), 4), Z = x(q), K = v(x(Z));
              Jt(K), qe(K, "pattern", "[a-z0-9][a-z0-9_\\-]{0,43}"), b(Z);
              var ae = v(Z, 2);
              b(q);
              var G = v(q, 2);
              {
                var U = (J) => {
                  var ve = Md(), Te = x(ve), ue = x(Te), oe = v(ue);
                  Jt(oe), b(Te);
                  var fe = v(Te, 2), M = v(fe, 2);
                  b(ve), R(() => {
                    E(ue, `Zum Entfernen ${n(Je).name ?? ""} eingeben`), fe.disabled = n(ge), M.disabled = n(ge) || n(Rt) !== n(Je).name;
                  }), sr(oe, () => n(Rt), ($) => h(Rt, $)), ne("click", fe, () => h(Je, void 0)), ne("click", M, () => He(n(Je))), c(J, ve);
                };
                N(G, (J) => {
                  n(Je) && J(U);
                });
              }
              var se = v(G, 2);
              {
                var le = (J) => {
                  var ve = Dn(), Te = k(ve, !0);
                  R(() => E(Te, n(Nt))), c(J, ve);
                };
                N(se, (J) => {
                  n(Nt) && J(le);
                });
              }
              var xe = v(se, 2);
              {
                var Ie = (J) => {
                  var ve = zd(), Te = k(ve, !0);
                  R(() => E(Te, n(At))), c(J, ve);
                };
                N(xe, (J) => {
                  n(At) && J(Ie);
                });
              }
              R((J) => ae.disabled = J, [() => n(ge) || !n(Mt).trim()]), Pa("submit", q, (J) => {
                J.preventDefault(), He();
              }), sr(K, () => n(Mt), (J) => h(Mt, J)), c(C, W);
            };
            N(Oe, (C) => {
              l() && C(it);
            });
          }
          var Qe = v(Oe, 2);
          {
            var Ae = (C) => {
              var W = Pd();
              c(C, W);
            }, S = (C) => {
              var W = Hd(), q = x(W), Z = v(x(q));
              We(Z, 21, () => n(Hr), (K) => K.idFull || K.id, (K, ae) => {
                var G = Ud(), U = x(G), se = x(U, !0), le = v(se), xe = k(le, !0);
                b(U);
                var Ie = v(U), J = x(Ie, !0), ve = v(J);
                {
                  var Te = (fe) => {
                    var M = ls();
                    R(() => M.disabled = n(ge) || !!n(ae).containers?.length), ne("click", M, () => {
                      h(Je, n(ae), !0), h(Rt, "");
                    }), c(fe, M);
                  };
                  N(ve, (fe) => {
                    n(ae).managed && l() && fe(Te);
                  });
                }
                b(Ie);
                var ue = v(Ie);
                We(
                  ue,
                  21,
                  () => n(ae).subnets ?? [],
                  dt,
                  (fe, M) => {
                    var $ = Vd(), De = x($, !0), D = v(De);
                    {
                      var z = (j) => {
                        var me = Bd(), $e = k(me);
                        R(() => E($e, `(Gateway ${n(M).gateway ?? ""})`)), c(j, me);
                      };
                      N(D, (j) => {
                        n(M).gateway && j(z);
                      });
                    }
                    b($), R(() => E(De, n(M).subnet)), c(fe, $);
                  },
                  (fe) => {
                    Cr();
                    var M = on("–");
                    c(fe, M);
                  }
                ), b(ue);
                var oe = v(ue);
                We(
                  oe,
                  21,
                  () => n(ae).containers ?? [],
                  dt,
                  (fe, M) => {
                    var $ = Wa(), De = k($, !0);
                    R(() => E(De, n(M).name)), c(fe, $);
                  },
                  (fe) => {
                    var M = Yd();
                    c(fe, M);
                  }
                ), b(oe), b(G), R(() => {
                  E(se, n(ae).name), E(xe, n(ae).id), E(J, n(ae).driver);
                }), c(K, G);
              }), b(Z), b(q), b(W), c(C, W);
            };
            N(Qe, (C) => {
              n(Hr).length === 0 ? C(Ae) : C(S, -1);
            });
          }
          b(ce), c(re, ce);
        }, yt = (re) => {
          var ce = Ja(), Oe = x(ce);
          {
            var it = (Ae) => {
              var S = qd();
              c(Ae, S);
            }, Qe = (Ae) => {
              var S = jd(), C = x(S), W = v(x(C));
              We(W, 21, () => n(an), (q) => q.name, (q, Z) => {
                var K = Kd(), ae = x(K), G = k(ae, !0), U = v(ae), se = k(U, !0), le = v(U), xe = k(le, !0), Ie = v(le), J = k(Ie, !0), ve = v(Ie), Te = k(ve, !0);
                b(K), R(
                  (ue, oe) => {
                    E(G, n(Z).name), E(se, n(Z).driver), E(xe, n(Z).mountpoint), E(J, ue), E(Te, oe);
                  },
                  [
                    () => n(Z).sizeBytes == null ? "nicht ermittelt" : Kr(n(Z).sizeBytes),
                    () => ia(n(Z).created)
                  ]
                ), c(q, K);
              }), b(W), b(C), b(S), c(Ae, S);
            };
            N(Oe, (Ae) => {
              n(an).length === 0 ? Ae(it) : Ae(Qe, -1);
            });
          }
          b(ce), c(re, ce);
        };
        N(at, (re) => {
          n(Lt) === "loading" ? re(ct) : n(Lt) === "error" ? re(_t, 1) : n(vt) === "containers" || n(vt) === "backups" ? re(Vt, 2) : n(vt) === "images" ? re(Dt, 3) : n(vt) === "networks" ? re(xt, 4) : n(vt) === "volumes" && re(yt, 5);
        });
      }
      b(Ye), R(
        (re) => {
          m = qr(I, 1, "tab", null, m, { active: n(vt) === "containers" }), I.disabled = n(ge), Fe = qr(be, 1, "tab", null, Fe, { active: n(vt) !== "containers" }), qe(be, "aria-expanded", n(nr)), E(je, `${re ?? ""} ▾`), nt.disabled = n(Pt) || n(ge), E(we, n(Pt) ? "Lädt …" : "Neu laden"), qe(Ye, "aria-busy", n(Pt));
        },
        [
          () => n(vt) === "containers" ? "Weitere" : wn.find((re) => re.id === n(vt))?.label
        ]
      ), ne("click", I, () => kn("containers")), ne("click", be, () => h(nr, !n(nr))), ne("click", nt, () => {
        h(gt, void 0), h(Nt, h(At, ""), !0), lr(ir);
      }), c(_, w);
    };
    N(Fa, (_) => {
      g() === "settings" ? _(Oa) : n(ar) ? _(Ia, 1) : _(Q, -1);
    });
  }
  return c(e, Tn), mi(Sa);
}
sl(["click"]);
customElements.define("nexos-plugin-docker", cl(
  Zd,
  {
    layout: {},
    networkAction: {},
    manageList: {},
    containerAction: {},
    updateCheck: {},
    apiBase: {},
    view: {}
  },
  [],
  [],
  { mode: "open" },
  qo
));
