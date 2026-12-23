const Nn = /* @__PURE__ */ Symbol("$state"), fo = /* @__PURE__ */ Symbol("component"), kl = /* @__PURE__ */ Symbol("legacy props"), co = /* @__PURE__ */ Symbol("attributes"), qi = /* @__PURE__ */ Symbol("class"), Ki = /* @__PURE__ */ Symbol("style"), Wi = /* @__PURE__ */ Symbol("text"), ya = /* @__PURE__ */ Symbol("form reset");
const Tl = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), $a = 3, Ma = 8, Rl = 1, Cl = 2, vo = 4, Al = 8, Sl = 16, _o = 1, po = "[", ho = "[!", Zi = "[?", ds = "]", On = {}, or = /* @__PURE__ */ Symbol("uninitialized"), Nl = "http://www.w3.org/1999/xhtml", go = !1;
function Dl() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function vi(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function Fl() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Ol() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let xe = !1;
function Qr(e) {
  xe = e;
}
let ke;
function Tr(e) {
  if (e === null)
    throw vi(), On;
  return ke = e;
}
function _i() {
  return Tr(/* @__PURE__ */ an(ke));
}
function g(e) {
  if (xe) {
    if (/* @__PURE__ */ an(ke) !== null)
      throw vi(), On;
    ke = e;
  }
}
function kn(e = 1) {
  if (xe) {
    for (var t = e, n = ke; t--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ an(n);
    ke = n;
  }
}
function Ji(e = !0) {
  for (var t = 0, n = ke; ; ) {
    if (sn(n) === Ma) {
      var a = Gn(n) ?? "";
      if (a === ds) {
        if (t === 0) return n;
        t -= 1;
      } else (a === po || a === ho || // "[?" followed by the serialized error, for failed boundaries
      a.startsWith(Zi) || // "[1", "[2", etc. for if blocks
      a[0] === "[" && !isNaN(Number(a.slice(1)))) && (t += 1);
    }
    var i = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ an(n)
    );
    e && Ss(n), n = i;
  }
}
function fs(e) {
  if (!e || sn(e) !== Ma)
    throw vi(), On;
  return Gn(e) ?? "";
}
var za = Array.isArray, Il = Array.prototype.indexOf, ia = Array.prototype.includes, pi = Array.from, ni = Object.keys, Aa = Object.defineProperty, Rn = Object.getOwnPropertyDescriptor, mo = Object.getOwnPropertyDescriptors, bo = Object.prototype, $l = Array.prototype, hi = Object.getPrototypeOf, Fs = Object.isExtensible;
const Eo = () => {
};
function Ml(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function zl() {
  var e, t, n = new Promise((a, i) => {
    e = a, t = i;
  });
  return { promise: n, resolve: e, reject: t };
}
function Ll(e, t) {
  if (Array.isArray(e))
    return e;
  if (!(Symbol.iterator in Object(e))) {
    const a = Math.min(
      t,
      /** @type {ArrayLike<T>} */
      e.length
    );
    return Array.from({ length: a }, (i, s) => (
      /** @type {ArrayLike<T>} */
      e[s]
    ));
  }
  const n = [];
  for (
    const a of
    /** @type {Iterable<T>} */
    e
  )
    if (n.push(a), n.length === t) break;
  return n;
}
function Bl(e) {
  var t = Ue;
  if (t === null)
    return e;
  if ((t.f & 32768) === 0 && (t.f & 4) === 0)
    throw e;
  gi(e, t);
}
function gi(e, t) {
  if (e === On)
    throw e;
  if (!(t !== null && (t.f & 16384) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & 128) !== 0 && (t.f & 33570816) === 0) {
        if ((t.f & 32768) === 0)
          throw e;
        try {
          t.b.error(e);
          return;
        } catch (n) {
          e = n;
        }
      }
      t = t.parent;
    }
    throw e;
  }
}
function Pl(e) {
  throw new Error("https://svelte.dev/e/lifecycle_outside_component");
}
function Vl(e, t, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Yl(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Ul() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function jl(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Hl() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Gl() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function xo() {
  throw new Error("https://svelte.dev/e/invalid_bundler_config");
}
function ql() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Kl() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Wl() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Zl() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let cs = !1, Jl = !1, vs = !1, lr = null;
function ai(e) {
  lr = e;
}
function mi(e, t = !1, n) {
  lr = {
    p: lr,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      Ue
    ),
    l: null
  };
}
function bi(e) {
  var t = (
    /** @type {ComponentContext} */
    lr
  ), n = t.e;
  if (n !== null) {
    t.e = null;
    for (var a of n)
      Do(a);
  }
  return e !== void 0 && (t.x = e), t.i = !0, lr = t.p, _s(e);
}
function _s(e = {}) {
  return Aa(e, fo, { value: !0 }), e;
}
function wo() {
  return !0;
}
let Yn = [];
function yo() {
  var e = Yn;
  Yn = [], Ml(e);
}
function ra(e) {
  if (Yn.length === 0 && !Ta) {
    var t = Yn;
    queueMicrotask(() => {
      t === Yn && yo();
    });
  }
  Yn.push(e);
}
function Xl() {
  for (; Yn.length > 0; )
    yo();
}
function ko(e) {
  return e === this.v;
}
function To(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Ro(e) {
  return !To(e, this.v);
}
const Ql = [];
function eu(e, t = !1, n = !1) {
  return Xa(e, /* @__PURE__ */ new Map(), "", Ql, null, n);
}
function Xa(e, t, n, a, i = null, s = !1) {
  if (typeof e == "object" && e !== null) {
    var o = t.get(e);
    if (o !== void 0) return o;
    if (e instanceof Map) return (
      /** @type {Snapshot<T>} */
      new Map(e)
    );
    if (e instanceof Set) return (
      /** @type {Snapshot<T>} */
      new Set(e)
    );
    if (za(e)) {
      var l = (
        /** @type {Snapshot<any>} */
        Array(e.length)
      );
      t.set(e, l), i !== null && t.set(i, l);
      for (var d = 0; d < e.length; d += 1) {
        var f = e[d];
        d in e && (l[d] = Xa(f, t, n, a, null, s));
      }
      return l;
    }
    if (hi(e) === bo) {
      l = {}, t.set(e, l), i !== null && t.set(i, l);
      for (var v of Object.keys(e))
        l[v] = Xa(
          // @ts-expect-error
          e[v],
          t,
          n,
          a,
          null,
          s
        );
      return l;
    }
    if (e instanceof Date)
      return e.getTime(), /** @type {Snapshot<T>} */
      structuredClone(e);
    if (typeof /** @type {T & { toJSON?: any } } */
    e.toJSON == "function" && !s)
      return Xa(
        /** @type {T & { toJSON(): any } } */
        e.toJSON(),
        t,
        n,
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
let Co = null;
function tu(e, t, n, a) {
  var i = t.map(Ei);
  {
    a(i);
    return;
  }
}
function ru(e) {
  for (; e.merged !== null; ) e = e.merged;
  return e;
}
const nu = -7169;
function gr(e, t) {
  e.f = e.f & nu | t;
}
function La(e) {
  (e.f & 512) !== 0 || e.edges === null ? gr(e, 1024) : gr(e, 4096);
}
// @__NO_SIDE_EFFECTS__
function Ei(e) {
  var t = 2050;
  return Ue !== null && (Ue.f |= 524288), {
    ctx: lr,
    deps: null,
    dv: null,
    edges: null,
    effects: null,
    equals: ko,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      or
    ),
    wv: 0,
    parent: Ue,
    ac: null
  };
}
const Os = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function ge(e) {
  const t = /* @__PURE__ */ Ei(e);
  return Po(t), t;
}
// @__NO_SIDE_EFFECTS__
function au(e) {
  const t = /* @__PURE__ */ Ei(e);
  return t.equals = Ro, t;
}
function iu(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var n = 0; n < t.length; n += 1)
      Mr(
        /** @type {Effect} */
        t[n]
      );
  }
}
function xi(e) {
  var t = Ue, n = e.parent;
  if (!hn && n !== null && e.v !== or && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (n.f & 24576) !== 0)
    return Dl(), La(e), e.v;
  In(n);
  try {
    return iu(e), jo(e);
  } finally {
    In(t);
  }
}
function Sa(e) {
  var t = (
    /** @type {Derived} */
    e
  );
  if (ks(t)) {
    var n = rr?.records, a = n?.get(t);
    a !== void 0 && fi(a.deps, a.dv) ? (n.delete(t), qo(t, a)) : xi(t);
  }
}
function ii(e) {
  var t = (
    /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
    Un
  ), n = t.get(e);
  if (n !== void 0 || $r !== null && (e.f & 512) === 0 && (n = Tu(e), n !== void 0))
    return n;
  var a = Da, i = (
    /** @type {Batch} */
    rr
  ), s = (
    /** @type {Map<Value, BatchValue>} */
    tt.get(e)
  ), o = s ?? e, l = s === void 0 ? (e.f & 67108864) !== 0 : s.assigned, d = (
    /** @type {DerivedRecord | undefined} */
    i.get_record(e)
  );
  return l && !ys((d ?? e).deps, o.wv) ? n = o : d !== void 0 && fi(d.deps, d.dv) ? n = d : s === void 0 && !l && e.dv !== null && fi(e.deps, e.dv) ? n = e : (xi(e), n = /** @type {DerivedRecord | undefined} */
  i.records?.get(e) ?? e), (e.f & 512) !== 0 ? t.set(e, n) : $r !== null && Ru(e, n, a), n;
}
function su(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & 134217728) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = Eo), Ts(t), ms(t));
}
function Ao(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && Fa(t);
}
function si(e, t) {
  var n = {
    f: 0,
    v: e,
    reactions: null,
    equals: ko,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function $(e, t) {
  const n = si(e);
  return Po(n), n;
}
// @__NO_SIDE_EFFECTS__
function So(e, t = !1, n = !0) {
  const a = si(e);
  return t || (a.equals = Ro), a;
}
function ka(e) {
  Oe !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!Gr || (Oe.f & 131072) !== 0) && wo() && (Oe.f & 4325394) !== 0 && (en === null || !en.has(e)) && Wl();
}
function _(e, t, n = !1) {
  return ka(e), Tn(e, t, n);
}
function Tn(e, t, n = !1) {
  let a = n ? hr(t) : t;
  return oi(e, a, Ca);
}
function ou(e, t) {
  return ka(e), oi(e, t, Ca);
}
function oi(e, t, n = null) {
  var a = e.equals(t) && (e.f & 8388608) === 0, i = tt?.get(e);
  if (!a || i !== void 0 && (i.e || !e.equals.call(i, t))) {
    var s = Kr.ensure();
    (e.f & 67110914) === 2050 && xi(
      /** @type {Derived} */
      e
    ), s.capture(e, t, a, !1, n), Ue !== null && (Ue.f & 1024) !== 0 && (Ue.f & 96) === 0 && (Or === null ? yu([e]) : Or.push(e));
  } else hn && No(e);
  return t;
}
function Ir(e, t = 1) {
  var n = r(e), a = t === 1 ? n++ : n--;
  return ou(e, n), a;
}
function Is(e) {
  Tn(e, e.v + 1);
}
let Dn = null, Jn = null, et = null, Wa = null, Dt = null;
function Xi(e) {
  Dt = e;
}
function li(e) {
  var t = Dt = {
    reverted_values: new Map(Dt?.reverted_values),
    derived_cache: /* @__PURE__ */ new Map(),
    parent: Dt
  };
  for (const [n, a] of e ?? []) t.reverted_values.set(n, a);
  return t;
}
function No(e) {
  for (var t = Dt; t !== null; t = t.parent)
    t.reverted_values.delete(e), t.derived_cache.clear();
}
let tt = null, Un = null, rr = null, Qi = null;
var Ni = /* @__PURE__ */ new Set();
let Ta = !1, Ra = null, Ca = null;
var $s = 0, Pn = null, Di = 0;
let lu = 1, Fi = null, Ms = 0;
const es = [], ui = [];
function uu(e) {
  for (let t = ui.length - 1; t >= 0; t--)
    e.wv >= ui[t] && es[t].push(e);
}
class Kr {
  id = lu++;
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
  #o = /* @__PURE__ */ new Set();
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
  #d = !1;
  constructor() {
    Jn === null ? Dn = Jn = this : (Jn.next = this, this.prev = Jn), Jn = this;
  }
  #v() {
    return !1;
  }
  /**
   * Whether `effect` is a branch that this batch skips, or that only exists offscreen for other batches
   * @param {Effect} effect
   */
  #f(t) {
    return this.#o.has(t) || (t.f & 33554432) !== 0 && !this.#u.has(t);
  }
  /**
   * Whether `effect` is inside a branch that this batch skips, i.e. doesn't exist in its view of the world
   * @param {Effect} effect
   */
  is_skipped(t) {
    for (var n = (
      /** @type {Effect | null} */
      t
    ); n !== null; n = n.parent)
      if (this.#f(n)) return !0;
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
  is_blocked_by(t, n = null) {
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
    this.#o.add(t), this.#u.delete(t);
  }
  /**
   * @param {Effect} effect
   */
  unskip_effect(t) {
    (this.#o.delete(t) || !this.#u.has(t) && ((t.f & 33554432) !== 0 || this.folded.some((n) => n.#o.has(t)))) && this.revalidate_branch(t), this.#u.add(t);
  }
  /**
   * Sync mode only (remove once non-async mode is removed)
   */
  get has_skipped_branches() {
    return this.#o.size > 0;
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
    for (var n = t.first; n !== null; n = n.next) {
      var a = n.f;
      (a & 24576) === 0 && !this.#f(n) && ((a & 131168) === 0 && n.fn !== null && this.schedule(n, 4096), this.revalidate_branch(n));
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
  #p(t) {
    var n = [];
    for (const o of this.#n)
      if (!((o.f & 24576) !== 0 || (o.f & 6144) === 0)) {
        for (var a = o, i = !1; a.parent !== null; ) {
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
        i || n.push(a);
      }
    return this.#n = [], n;
  }
  #c() {
    for (var t = this; t !== null; )
      t = t.#E();
  }
  /**
   * Processes this batch and returns the batch that needs to be processed next, if any
   * @returns {Batch | null}
   */
  #E() {
    if (et = Wa = this, this.#a.length > 0) {
      for (const L of this.#a) {
        var t = this.#t.get(L) ?? 0;
        t <= 1 ? this.#t.delete(L) : this.#t.set(L, t - 1);
      }
      this.#a.length = 0;
    }
    if (Dt?.derived_cache.clear(), this.started = !0, Fi = this.id, this.#s.size > 0) {
      for (const [L, B] of this.#s) this.#b(L, B);
      this.#s.clear();
    }
    this.activate();
    for (var n = Ra = [], a = [], i = Ca = [], s = Ms + 1; this.#n.length > 0; ) {
      $s++ > 1e3 && (this.#_(), cu());
      var o = ++Ms, l = this.#p(o);
      es.push(l), ui.push(o);
      try {
        for (let L = 0; L < l.length; L++) {
          var d = l[L];
          (d.f & 16384) === 0 && this.#g(d, n, a, o);
        }
      } catch (L) {
        const B = this.#v();
        if (B)
          this.#l(a), this.#l(n), this.#l(this.#n), this.#l(i);
        else {
          for (const j of this.#n)
            gr(j, 1024);
          for (const j of i)
            gr(j, 1024);
        }
        this.#n = [];
        for (const j of l)
          ts(j, 0);
        throw B || this.discard(), L;
      } finally {
        es.pop(), ui.pop();
      }
      if (this.#n.length > 0) {
        for (const L of a) this.#n.push(L);
        for (const L of n) this.#n.push(L);
        a.length = 0, n.length = 0;
      }
    }
    if (et = null, i.length > 0) {
      var f = Kr.ensure();
      for (const L of i)
        (L.f & 1024) === 0 && f.schedule(L, 4096);
    }
    if (Ra = null, Ca = null, this.merge_requests.size > 0) {
      const L = Array.from(this.merge_requests, ru).filter((B) => B !== this && B.linked && !B.is_fork).sort((B, j) => B.id - j.id);
      if (this.merge_requests.clear(), L.length > 0) {
        this.#l(a), this.#l(n);
        for (var v = this, b = L.length; b--; ) {
          var y = L[b];
          y !== v && (y.#w(v), v = y);
        }
        return v;
      }
    }
    if (this.#v()) {
      this.#l(a), this.#l(n);
      for (const L of this.#o)
        ts(L, s);
      return i.length > 0 ? (
        /** @type {Batch} */
        /** @type {unknown} */
        et
      ) : null;
    }
    const O = this.#x();
    if (O)
      return this.#l(a), this.#l(n), O.#w(this), O;
    this.#k(!0), this.#y(this.#e);
    var I = Za, Q = Qn;
    try {
      Za = !0;
      var S = zs(a);
      zs(n, S);
    } finally {
      Za = I, Qn = Q;
    }
    this.#i?.resolve();
    var z = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      et
    );
    if (this.#t.size === 0 && (this.#n.length === 0 || z !== null) && this.#_(), z !== null && Dt !== null)
      for (const [L, B] of Dt.reverted_values)
        z.previous.get(L)?.wv !== B.wv && Dt.reverted_values.delete(L);
    return z;
  }
  /**
   * Schedule the reactions that (transitively) depend on `sources` for re-validation in this batch.
   * They are marked MAYBE_DIRTY, which means that they are only re-run if the exact versions
   * of their dependencies differ from the ones they last saw (in this batch's view of the world)
   * @param {Iterable<Source>} sources
   */
  #h(t) {
  }
  /**
   * Traverse the effect tree, executing effects or stashing
   * them for later execution as appropriate
   * @param {Effect} root
   * @param {Effect[]} effects
   * @param {Effect[]} render_effects
   * @param {number} version
   */
  #g(t, n, a, i) {
    t.wv = i - 1;
    for (var s = t.first; s !== null; ) {
      var o = s.f, l = (o & 96) !== 0, d = l && s.wv < i, f = d || (o & 139264) !== 0 || this.#f(s);
      if (!f && s.fn !== null) {
        l ? (o & 64) !== 0 && (s.wv = i - 1) : (o & 4) !== 0 ? n.push(s) : ks(s) && Fa(s);
        var v = s.first;
        if (v !== null) {
          s = v;
          continue;
        }
      }
      for (; s !== null; ) {
        var b = s.next;
        if (b !== null) {
          s = b;
          break;
        }
        s = s.parent;
      }
    }
  }
  #x() {
    for (var t = this.prev; t !== null; t = t.prev)
      if (!t.is_fork && this.#R(t)) return t;
    return null;
  }
  /** @param {Batch} batch */
  #R(t) {
    for (const n of this.current.keys())
      if (t.current.has(n)) return !0;
    return !1;
  }
  /**
   * Take over the writes of a later batch that depends on this one, because it finished first
   * or aborted one of this batch's runs.
   * Values it produced (async results, deriveds) remain valid; block effects select their
   * branches again for this batch, if needed (their selections are keyed by batch)
   * @param {Batch} batch
   */
  #w(t) {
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
        this.#m(a, i);
      t.#s.clear();
    }
    const n = () => t.discard();
    this.oncommit(n), this.ondiscard(n), t.merged = this, t.#_();
  }
  /**
   * Note that `effect` needs to be (re-)validated, without downgrading a DIRTY effect to MAYBE_DIRTY
   * @param {Effect} effect
   * @param {number} status DIRTY or MAYBE_DIRTY
   */
  #m(t, n) {
    (n === 2048 || this.#s.get(t) !== 2048) && this.#s.set(t, n);
  }
  /**
   * @param {Effect[]} effects
   */
  #l(t) {
    for (var n = 0; n < t.length; n += 1) {
      var a = t[n], i = a.f & 6144;
      i !== 0 && (this.#m(a, a.dv === null ? 4096 : i), gr(a, 1024));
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
  capture(t, n, a, i = !1, s = null) {
    var o = this.previous.get(t), l = _u(this, t);
    o === void 0 && (o = l?.previous.get(t), o === void 0 && (t.v !== or || (t.f & 4194306) === 0) && (o = {
      v: t.v,
      wv: t.wv,
      e: (t.f & 8388608) !== 0,
      assigned: (t.f & 67108864) !== 0
    }), o !== void 0 && this.previous.set(t, o)), hn ? No(t) : o !== void 0 && (Dt?.reverted_values.set(t, o), Dt?.derived_cache.clear());
    var d = {
      v: n,
      wv: a ? t.wv : ws(),
      e: i,
      // a write to a derived is an assignment
      assigned: (t.f & 2) !== 0,
      async: (t.f & 4194304) !== 0
    };
    this.current.set(t, d), Za && (Qn ??= /* @__PURE__ */ new Set()).add(t), tt?.set(t, d), a && xs(), Un?.delete(
      /** @type {Derived} */
      t
    ), !this.is_fork && l !== null && l.previous.set(t, d), !this.is_fork && !a && l === null && pu(t, d), a || (Pn = null, Di = 0, this.mark(t, 2048, s), Pn = null);
  }
  deactivate() {
    et = Wa = tt = Un = rr = null;
  }
  flush() {
    var t = li(this.previous);
    try {
      if (this.#c(), Ni.size > 0)
        for (const n of Ni)
          Ni.delete(n), n.linked && !n.#d && n.#c();
    } finally {
      $s = 0, Qi = null, Ra = null, Ca = null, Dt = t.parent, this.deactivate();
    }
  }
  discard() {
    this.#y(this.#r);
    for (const t of this.async_deriveds.values())
      t.reject(Os);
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
      Cn?.size ? Cn : null
    );
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    (this.#r ??= /* @__PURE__ */ new Map()).set(
      t,
      Cn?.size ? Cn : null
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
    t === null || t.size === 0 || (Pa(() => {
      for (const [a, i] of t) {
        if (i === null) {
          a(this);
          continue;
        }
        var n = li();
        for (const [s, o] of i)
          n.reverted_values.has(s) && n.reverted_values.set(s, o);
        try {
          a(this);
        } finally {
          Dt = n.parent;
        }
      }
    }), t.clear());
  }
  settled() {
    return (this.#i ??= zl()).promise;
  }
  static ensure() {
    if (et === null) {
      const t = et = new Kr();
      Wa === null && !Ta && ra(() => {
        t.started || t.flush();
      });
    }
    return et;
  }
  /**
   * Make this the current batch, and its view of the world the active one
   */
  activate() {
    et = this, rr = this, Fi !== this.id && (Fi = null);
    {
      tt = Un = null;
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
    for (var n = this.records?.get(t), a = this.folded.length; n === void 0 && a--; )
      n = this.folded[a].records?.get(t);
    return n;
  }
  /**
   * @param {Value} signal
   * @param {number} status should be DIRTY or MAYBE_DIRTY
   * @param {Effect[] | null} [updated_during_traversal]
   * @returns {void}
   */
  mark(t, n, a = null) {
    var i = t.reactions;
    if (i !== null) {
      var s = i.length;
      if (Di += s, Di > 1e5 && Pn === null && (Pn = /* @__PURE__ */ new Set()), Pn !== null) {
        if (Pn.has(t)) return;
        Pn.add(t);
      }
      for (var o = 0; o < s; o++) {
        var l = i[o], d = l.f, f = (d & 2048) === 0;
        if ((d & 2) !== 0) {
          f && gr(l, n);
          var v = (
            /** @type {Derived} */
            l
          );
          Un?.delete(v), this.mark(v, 4096, a);
        } else if (f) {
          var b = (
            /** @type {Effect} */
            l
          );
          (d & 16) !== 0 && vn !== null && (gr(b, n), vn.add(b)), a !== null ? (gr(b, n), a.push(b)) : this.schedule(b, n);
        }
      }
    }
  }
  /**
   * Schedule `effect` to be (re-)validated when this batch is processed.
   * @param {Effect} effect
   * @param {number} status DIRTY or MAYBE_DIRTY
   */
  schedule(t, n) {
    if (Qi = t, Wa === this || !this.started && !this.is_fork && t === Oe) {
      this.#b(t, n);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && rr === null) {
      this.#b(t, n);
      return;
    }
    (t.f & 2097152) === 0 && (n = 4096), this.#m(t, n);
  }
  /**
   * @param {Effect} effect
   * @param {number} status
   */
  #b(t, n) {
    (t.f & 2048) === 0 && gr(t, n), this.#n.push(t);
  }
  /** @param {boolean} commit whether the effects' runs become global state */
  #k(t = !1) {
    var n = this.records;
    if (n !== null) {
      this.records = null;
      for (const [i, s] of n)
        if ((i.f & 16386) === 0) {
          var a = (i.f & 4194304) !== 0 && Vs(s) && !Vs(i);
          if (t && !a && (qo(i, s), (i.f & 4194304) !== 0))
            for (let o = Dn; o !== null; o = o.next)
              o !== this && !o.records?.has(i) && o.async_deriveds.get(
                /** @type {Effect} */
                i
              )?.reject(Os);
          Du(i);
        }
    }
  }
  /**
   * A batch that committed while work inside a pending boundary was in flight stays linked, so that the results
   * arrive in it. Its writes are the real world now, part of every other batch's view, so it comes first from now
   * on: This ensures logic about who sees what values in intersects/merge/etc work correctly.
   */
  #A() {
  }
  #_() {
    if (this.linked) {
      var t = this.prev, n = this.next;
      t === null ? Dn = n : t.next = n, n === null ? Jn = t : n.prev = t, this.linked = !1, this.#k();
    }
  }
}
let du = null;
function Mt(e) {
  return fu(e);
}
function fu(e) {
  var t = Ta, n = rr !== et ? rr : null;
  Ta = !0;
  try {
    for (var a; ; ) {
      if (Xl(), et === null)
        return (
          /** @type {T} */
          a
        );
      et.flush();
    }
  } finally {
    Ta = t, rr = n;
  }
}
function cu() {
  try {
    Hl();
  } catch (e) {
    gi(e, Qi);
  }
}
var Za = !1, Qn = null;
let vn = null, Cn = null;
function vu(e) {
  if ((e.f & 32772) !== 4) return !1;
  for (var t = e.b; t !== null; t = t.parent)
    if (t.is_pending)
      return t.defer_effect(e), !0;
  return !1;
}
function zs(e, t = null) {
  var n = e.length;
  if (n === 0) return t;
  for (var a = 0; a < n; ) {
    var i = e[a++];
    if ((i.f & 24576) === 0 && // don't run if already marked for destruction in the next batch
    // (this can happen if an effect writes a value which e.g. makes an if block falsy)
    !et?.is_skipped(i) && !vu(i) && ks(i)) {
      vn = /* @__PURE__ */ new Set();
      var s = Na;
      if (Fa(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && bs(i), vn?.size > 0) {
        var o = Dt;
        t !== null && li(t);
        var l = Cn;
        Cn = new Map(t);
        try {
          for (const f of vn) {
            if ((f.f & 24576) !== 0 || et?.is_skipped(f)) continue;
            const v = [f];
            let b = f.parent;
            for (; b !== null; )
              vn.has(b) && (vn.delete(b), v.push(b)), b = b.parent;
            for (let y = v.length - 1; y >= 0; y--) {
              const O = v[y];
              (O.f & 24576) !== 0 || et?.is_skipped(O) || Fa(O);
            }
          }
        } finally {
          Cn = l, vn?.clear(), Dt = o;
        }
      }
      if (Na !== s && et !== null && Qn !== null)
        for (const f of Qn) {
          var d = et.current.get(f);
          d !== void 0 && d.wv > s && (t ??= /* @__PURE__ */ new Map()).set(f, d);
        }
    }
    Qn?.clear();
  }
  return vn = null, t;
}
function _u(e, t) {
  for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t)); )
    n = n.next;
  return n;
}
function pu(e, t) {
  xs(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | 8388608 : e.f & -8388609, (e.f & 2) !== 0 && (e.f |= 67108864, La(
    /** @type {Derived} */
    e
  ));
}
function ts(e, t) {
  if (!(t !== 0 && (e.f & 32) !== 0 && e.wv < t)) {
    gr(e, 1024);
    for (var n = e.first; n !== null; )
      ts(n, t), n = n.next;
  }
}
function hu(e) {
  Ue === null && (Oe === null && jl(), Ul()), hn && Yl();
}
function gu(e, t) {
  var n = t.last;
  n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function pn(e, t) {
  var n = Ue;
  n !== null && (n.f & 8192) !== 0 && (e |= 8192);
  var a = {
    ctx: lr,
    deps: null,
    dv: null,
    edges: null,
    nodes: null,
    f: e | 2048 | 512,
    first: null,
    fn: t,
    last: null,
    next: null,
    parent: n,
    b: n && n.b,
    prev: null,
    teardown: null,
    wv: 0,
    ac: null,
    r: Co
  }, i = a;
  if ((e & 4) !== 0)
    Ra !== null ? Ra.push(a) : Kr.ensure().schedule(a, 2048);
  else if (t !== null) {
    try {
      Fa(a);
    } catch (o) {
      throw Mr(a), o;
    }
    i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && // either `null`, or a singular child
    (i.f & 524288) === 0 && (i = i.first, (e & 16) !== 0 && (e & 65536) !== 0 && i !== null && (i.f |= 65536));
  }
  if (i !== null && (i.parent = n, n !== null && gu(i, n), Oe !== null && (Oe.f & 2) !== 0 && (e & 64) === 0)) {
    var s = (
      /** @type {Derived} */
      Oe
    );
    (s.effects ??= []).push(i);
  }
  return a;
}
function mu() {
  return Oe !== null && !Gr;
}
function ps(e) {
  const t = pn(8, null);
  return gr(t, 1024), t.teardown = e, t;
}
function Hr(e) {
  hu();
  var t = (
    /** @type {Effect} */
    Ue.f
  ), n = !Oe && (t & 32) !== 0 && lr !== null && !lr.i;
  if (n) {
    var a = (
      /** @type {ComponentContext} */
      lr
    );
    (a.e ??= []).push(e);
  } else
    return Do(e);
}
function Do(e) {
  return pn(4, e);
}
function bu(e) {
  Kr.ensure();
  const t = pn(524352, e);
  return () => {
    Mr(t);
  };
}
function Eu(e) {
  Kr.ensure();
  const t = pn(524352, e);
  return (n = {}) => new Promise((a) => {
    n.outro ? na(t, () => {
      Mr(t), a(void 0);
    }) : (Mr(t), a(void 0));
  });
}
function hs(e) {
  return pn(4, e);
}
function Ba(e, t = 0) {
  return pn(8 | t, e);
}
function R(e, t = [], n = [], a = []) {
  tu(a, t, n, (i) => {
    pn(8, () => {
      e(...i.map(r));
    });
  });
}
function gs(e, t = 0) {
  var n = pn(16 | t, e);
  return n;
}
function Fn(e) {
  return pn(524320, e);
}
function Fo(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const n = hn, a = wi, i = Dt, s = Oe;
    Bs(!0), rn(null);
    try {
      t.call(null);
    } catch (o) {
      gi(o, e.parent);
    } finally {
      Bs(n, a), Xi(i), rn(s);
    }
  }
}
function ms(e, t = !1) {
  var n = e.first;
  for (e.first = e.last = null; n !== null; ) {
    var a = n.next;
    (n.f & 64) !== 0 ? Oo(n) : Mr(n, t), n = a;
  }
}
function xu(e) {
  for (var t = e.first; t !== null; ) {
    var n = t.next;
    (t.f & 64) !== 0 ? (bs(t), Oo(t)) : (t.f & 32) === 0 && Mr(t), t = n;
  }
}
function Oo(e) {
  e.parent = e.prev = e.next = null, uu(e);
}
function Mr(e, t = !0) {
  var n = !1;
  (t || (e.f & 262144) !== 0) && e.nodes !== null && e.nodes.end !== null && (wu(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), n = !0), e.f |= 33554432, ms(e, t && !n), Ts(e);
  var a = e.nodes && e.nodes.t;
  if (a !== null)
    for (const s of a)
      s.stop();
  Fo(e), e.f ^= 33554432, e.f |= 16384;
  var i = e.parent;
  i !== null && i.first !== null && bs(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function wu(e, t) {
  for (; e !== null; ) {
    var n = e === t ? null : /* @__PURE__ */ an(e);
    Ss(
      /** @type {ChildNode} */
      e
    ), e = n;
  }
}
function bs(e) {
  var t = e.parent, n = e.prev, a = e.next;
  n !== null && (n.next = a), a !== null && (a.prev = n), t !== null && (t.first === e && (t.first = a), t.last === e && (t.last = n));
}
function na(e, t, n = !0) {
  var a = [];
  e.f |= 256, Io(e, a, !0);
  var i = () => {
    n && Mr(e), t && t();
  }, s = a.length;
  if (s > 0) {
    var o = Dt, l = () => {
      if (!--s) {
        var f = Dt;
        try {
          o && (o.derived_cache.clear(), Xi(o)), i();
        } finally {
          o && Xi(f);
        }
      }
    };
    for (var d of a)
      d.out(l);
  } else
    i();
}
function Io(e, t, n) {
  if ((e.f & 8192) === 0) {
    e.f ^= 8192;
    var a = e.nodes && e.nodes.t;
    if (a !== null)
      for (const l of a)
        (l.is_global || n) && t.push(l);
    for (var i = e.first; i !== null; ) {
      var s = i.next;
      if ((i.f & 64) === 0) {
        var o = (i.f & 65536) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (i.f & 32) !== 0 && (e.f & 16) !== 0;
        Io(i, t, o ? n : !1);
      }
      i = s;
    }
  }
}
function di(e) {
  e.f &= -257, $o(e, !0);
}
function $o(e, t) {
  if ((e.f & 256) === 0 && (e.f & 8192) !== 0) {
    e.f ^= 8192;
    var n = cs;
    ((e.f & 1024) === 0 || n) && Kr.ensure().schedule(e, 4096);
    for (var a = e.first; a !== null; ) {
      var i = a.next, s = (a.f & 65536) !== 0 || (a.f & 32) !== 0;
      $o(a, s ? t : !1), a = i;
    }
    var o = e.nodes && e.nodes.t;
    if (o !== null)
      for (const l of o)
        (l.is_global || t) && l.in();
  }
}
function Mo(e, t) {
  if (e.nodes)
    for (var n = e.nodes.start, a = e.nodes.end; n !== null; ) {
      var i = n === a ? null : /* @__PURE__ */ an(n);
      nn(t, n), n = i;
    }
}
let Ls = !1;
function zo() {
  Ls || (Ls = !0, ol(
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
            t[ya]?.();
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function Lo(e) {
  var t = Oe, n = Ue;
  rn(null), In(null);
  try {
    return e();
  } finally {
    rn(t), In(n);
  }
}
function Es(e, t, n, a = n) {
  e.addEventListener(t, () => Lo(n));
  const i = (
    /** @type {any} */
    e[ya]
  );
  i ? e[ya] = () => {
    i(), a(!0);
  } : e[ya] = () => a(!0), zo();
}
let hn = !1, wi = 0;
function Bs(e, t = Na) {
  hn = e, wi = t;
}
let Bo = { v: void 0, wv: 0, e: !1, assigned: !1 }, Oe = null, Gr = !1;
function rn(e) {
  Oe = e;
}
let Ue = null;
function In(e) {
  Ue = e;
}
let en = null;
function Po(e) {
  Oe !== null && ((Oe.f & 2097152) !== 0 || (Oe.f & 2) !== 0) && (en ??= /* @__PURE__ */ new Set()).add(e);
}
let Ft = null, kr = 0, ea = null, Or = null;
function yu(e) {
  Or = e;
}
let Na = 1, jn = 0, Hn = jn;
function Ps(e) {
  Hn = e;
}
let tn = 0, $r = null, Da = 0;
function xs() {
  tn !== 0 && ($r?.clear(), Da++);
}
function ku() {
  tn = 0, $r = null;
}
function Tu(e) {
  if ($r !== null) {
    var t = $r.get(e);
    if (t && t.entry.wv === t.wv) return t.entry;
  }
}
function Ru(e, t, n) {
  $r !== null && n === Da && $r.set(e, { entry: t, wv: t.wv });
}
function ws(e = !1) {
  return e || xs(), ++Na;
}
function Vo(e) {
  return tt === null ? (Sa(e), e.wv) : (e.f & 2) !== 0 ? ii(
    /** @type {Derived} */
    e
  ).wv : (tt.get(e) ?? e).wv;
}
function fi(e, t) {
  if (e !== null) {
    tn !== 0 && tt !== null && (tn += t.length, tn > 1e5 && ($r ??= /* @__PURE__ */ new Map()));
    for (var n = 0; n < t.length; n++)
      if (Vo(e[n]) !== t[n]) return !1;
  }
  return !0;
}
function ys(e, t, n = null) {
  if (e !== null)
    for (var a = 0; a < e.length; a++) {
      var i = e[a];
      if ((i.f & 2) === 0) {
        if (Vo(i) > t) return !0;
        continue;
      }
      var s = (
        /** @type {Derived} */
        i
      );
      if (tt === null ? Sa(
        /** @type {Derived} */
        i
      ) : s = ii(
        /** @type {Derived} */
        i
      ), s.wv > t) {
        var o = s === i ? (i.f & 67108864) !== 0 : !("dv" in s);
        if (o) return !0;
        if (n === null)
          n = /* @__PURE__ */ new Set();
        else if (n.has(s))
          continue;
        if (ys(
          /** @type {DerivedRecord} */
          s.deps,
          t,
          n
        ))
          return !0;
        n.add(s);
      }
    }
  return !1;
}
function Yo(e) {
  return (e.f & 4194320) !== 0 && rr?.get_record(e) || e;
}
function ks(e) {
  var t = e.f;
  if ((t & 6144) === 0)
    return !1;
  if ((t & 67108864) !== 0) {
    if (ys(e.deps, e.wv)) return !0;
  } else {
    if ((t & 2048) !== 0)
      return !0;
    var n = Yo(e), a = n.deps, i = n.dv;
    if (i === null) return !0;
    if (tt === null) {
      var s = tn !== 0, o = Da;
      if (s && (tn += i.length, tn > 1e5 && ($r ??= /* @__PURE__ */ new Map(), (t & 512) === 0 && $r.get(
        /** @type {Derived} */
        e
      ) === null)))
        return !1;
      for (var l = 0, d = i.length; l < d; l++) {
        var f = (
          /** @type {Value[]} */
          a[l]
        );
        if (Sa(f), f.wv !== i[l]) return !0;
      }
      s && (t & 514) === 2 && o === Da && $r?.set(
        /** @type {Derived} */
        e,
        null
      );
    } else if (!fi(a, i))
      return !0;
  }
  return (t & 512) !== 0 && gr(e, 1024), !1;
}
function Uo(e, t, n) {
  var a = e.reactions;
  if (a !== null && !(en !== null && en.has(e)))
    for (var i = n === void 0 ? 2048 : 4096, s = 0; s < a.length; s++) {
      var o = a[s];
      if ((o.f & 2) !== 0) {
        var l = (
          /** @type {Derived} */
          o
        );
        if (n ??= /* @__PURE__ */ new Set(), n.has(l)) continue;
        n.add(l), Uo(l, t, n);
      } else t === o && Kr.ensure().schedule(t, i);
    }
}
let Xn = null;
function Vs({ deps: e, dv: t }) {
  return t === null || t.some((n, a) => (
    /** @type {Value[]} */
    e[a].wv !== n
  ));
}
function Cu(e) {
  return (e & 4194304) === 0 && (e & 32784) !== 32784 ? !1 : rr !== null && rr === et;
}
function jo(e) {
  var t = Ft, n = kr, a = ea, i = Or, s = Oe, o = en, l = lr, d = Gr, f = Hn, v = e.f;
  Ft = /** @type {null | Value[]} */
  null, kr = 0, ea = null, Or = null, Oe = (v & 96) === 0 ? e : null, en = null, ai(e.ctx), Gr = !1, Hn = ++jn;
  var b = Xn;
  Xn = null;
  try {
    e.f |= 2097152;
    var y = (
      /** @type {Function} */
      e.fn
    ), O = y();
    if (e.f |= 32768, Ys(e, v, O, !1), wo() && Or !== null && !Gr && // bail out if the effect didn't read anything
    (Ft !== null || kr > 0) && (e.f & 6146) === 0)
      for (var I = 0; I < /** @type {Source[]} */
      Or.length; I++)
        Uo(
          Or[I],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if (jn++, s.deps !== null)
        for (let S = 0; S < n; S += 1)
          s.deps[S].rv = jn;
      if (t !== null)
        for (const S of t)
          S.rv = jn;
      Or !== null && (i === null ? i = Or : i.push(.../** @type {Source[]} */
      Or));
    }
    return O;
  } catch (S) {
    var Q = S;
    try {
      Q = Bl(S);
    } finally {
      Ys(e, v, Q, Q === S);
    }
    return Q;
  } finally {
    Xn?.signal, e.f ^= 2097152, Ft = t, kr = n, ea = a, Or = i, Oe = s, en = o, ai(l), Gr = d, Hn = f, Xn = b;
  }
}
function Ys(e, t, n, a) {
  var i = e.deps, s = kr + (Ft === null ? 0 : Ft.length), o = e.dv;
  if ((e.f & 16384) === 0) {
    if ((t & 2) !== 0 && hn) {
      for (var l = 0, d = 0; d < s; d++) {
        var f = d < kr ? (
          /** @type {Value[]} */
          i[d]
        ) : (
          /** @type {Value[]} */
          Ft[d - kr]
        );
        l = Math.max(l, Xo(f));
      }
      Bo = {
        v: n,
        wv: l,
        e: a,
        assigned: (t & 67108864) !== 0
      };
      return;
    }
    if ((t & 2) !== 0 && tt === null && Dn !== null && Dn.next !== null && Go(
      /** @type {Derived} */
      e,
      t
    ), Ft === null && tt === null && o !== null && s === i?.length && e.edges === i && (t & 4194320) === 0) {
      for (var v = 0; v < s; v++) o[v] = i[v].wv;
      o.length !== s && (o.length = s), (t & 2) !== 0 && Ho(
        /** @type {Derived} */
        e,
        n,
        a
      );
      return;
    }
    Au(e, t, s, n, a);
  }
}
function Ho(e, t, n) {
  var a = e.f & -67108865;
  (n || (a & 8388608) !== 0 || !e.equals(t)) && (e.v = t, e.wv = ws(!0), a = n ? a | 8388608 : a & -8388609), e.f = a, La(e);
}
function Au(e, t, n, a, i) {
  var s = Cu(t);
  if (tt !== null && (t & 2) !== 0) {
    var o = tt.get(
      /** @type {Derived} */
      e
    );
    o !== void 0 && o.wv !== /** @type {Derived} */
    e.wv && (s = !0);
  }
  var l = e.deps, d = l;
  (Ft !== null || kr !== l?.length) && (d = kr === 0 ? Ft : (
    /** @type {Value[]} */
    l.slice(0, kr).concat(Ft ?? [])
  ));
  for (var f = !s && tt === null && e.dv !== null ? e.dv : [], v = 0; v < n; v++) {
    var b = (
      /** @type {Value[]} */
      d[v]
    );
    f[v] = Su(b), tt !== null && (t & 2) !== 0 && (f[v] !== b.wv || (b.f & 1026) === 2) && (s = !0);
  }
  f.length !== n && (f.length = n), !s && tt !== null && (t & 2) !== 0 && Go(
    /** @type {Derived} */
    e,
    t
  );
  var y = s || Ko(e), O = mu() && (e.f & 512) !== 0, I = e.edges;
  if (s && I !== null) {
    if (Ft !== null) {
      e.edges = I = I.slice();
      for (b of Ft)
        ia.call(I, b) || (I.push(b), O && (b.reactions ??= []).push(e));
    }
  } else if (!y && I === l) {
    if (I !== null)
      for (v = kr; v < I.length; v++) ci(e, I[v]);
    if (O && Ft !== null)
      for (b of Ft) (b.reactions ??= []).push(e);
    e.edges = d;
  } else {
    var Q = new Set(d);
    if (y)
      for (var S = Dn; S !== null; S = S.next)
        for (b of S.records?.get(e)?.deps ?? []) Q.add(b);
    var z = y ? Array.from(Q) : d;
    for (b of I ?? [])
      Q.delete(b) || ci(e, b);
    if (O)
      for (b of Q) (b.reactions ??= []).push(e);
    e.edges = z;
  }
  if (s) {
    var L = (
      /** @type {Batch} */
      rr
    );
    (L.records ??= /* @__PURE__ */ new Map()).set(
      e,
      (t & 2) !== 0 ? {
        deps: d,
        dv: f,
        v: a,
        e: i,
        wv: Nu(
          /** @type {Derived} */
          e,
          L,
          a,
          i
        ),
        ac: Xn
      } : { deps: d, dv: f, ac: Xn }
    );
  } else
    e.deps = d, e.dv = f, (t & 2) !== 0 && (Ho(
      /** @type {Derived} */
      e,
      a,
      i
    ), rr?.records?.delete(e));
}
function Go(e, t) {
  var n = e.dv;
  if (
    // no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
    !(n === null || n.length === 0 || // an assigned value isn't a run, see `get_view`
    (t & 67108864) !== 0)
  )
    for (var a, i = Dn; i !== null; i = i.next)
      i !== rr && !i.records?.has(e) && (a ??= {
        deps: e.deps,
        dv: n.slice(),
        v: e.v,
        wv: e.wv,
        e: (t & 8388608) !== 0
      }, (i.records ??= /* @__PURE__ */ new Map()).set(e, a));
}
function Su(e) {
  if (tt === null) return e.wv;
  if ((e.f & 2) !== 0) {
    var t = (
      /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
      Un
    ), n = t.get(
      /** @type {Derived} */
      e
    );
    return n !== void 0 ? n.wv : ea?.get(
      /** @type {Derived} */
      e
    ) ?? -1;
  }
  return (tt.get(e) ?? e).wv;
}
function Nu(e, t, n, a) {
  if (!a) {
    var i = (
      /** @type {DerivedRecord | undefined} */
      t.get_record(e)
    );
    if (i !== void 0 && !i.e && e.equals.call(i, n))
      return i.wv;
    if ((e.f & 8388608) === 0 && e.equals(n)) return e.wv;
  }
  return ws(!0);
}
function qo(e, t) {
  if (e.deps = t.deps, e.dv = (e.f & 2) !== 0 ? t.dv.slice() : t.dv, (e.f & 2) !== 0) {
    var n = (
      /** @type {Derived} */
      e
    );
    n.v = t.v, n.wv = /** @type {number} */
    t.wv, n.f = (t.e ? n.f | 8388608 : n.f & -8388609) & -67108865, La(n);
  }
  e.ac = t.ac ?? null, t.ac = null;
}
function Ko(e) {
  for (var t = Dn; t !== null; t = t.next)
    if (t.records?.has(e)) return !0;
  return !1;
}
function Du(e) {
  var t = e.edges, n = e.deps;
  if (!(t === n || Ko(e))) {
    for (
      var a of
      /** @type {Value[]} */
      t
    )
      (n === null || !ia.call(n, a)) && ci(e, a);
    e.edges = n;
  }
}
function Wo(e, t) {
  var n = e.reactions ??= [];
  ia.call(n, t) || n.push(t);
}
function ci(e, t) {
  let n = t.reactions;
  if (n !== null) {
    var a = Il.call(n, e);
    if (a !== -1) {
      var i = n.length - 1;
      i === 0 ? n = t.reactions = null : (n[a] = n[i], n.pop());
    }
  }
  if (n === null && (t.f & 2) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (Ft === null || !ia.call(Ft, t))) {
    var s = (
      /** @type {Derived} */
      t
    );
    (s.f & 512) !== 0 && (s.f ^= 512, Un?.delete(s)), s.v !== or && La(s), su(s), Ts(s);
  }
}
function Ts(e) {
  var t = e.edges;
  if (t !== null)
    for (var n = 0; n < t.length; n++)
      ci(e, t[n]);
}
function Fa(e) {
  var t = e.f;
  if ((t & 16384) === 0) {
    gr(e, 1024);
    var n = Ue;
    Ue = e;
    try {
      if ((t & 16777232) !== 0 ? xu(e) : ms(e), Fo(e), (e.f & 16384) !== 0) return;
      var a = jo(e);
      e.teardown = typeof a == "function" ? a : null, (t & 96) === 0 && (e.wv = Na);
      var i;
      go && Jl && (e.f & 2048) !== 0 && e.edges;
    } finally {
      Ue = n;
    }
  }
}
async function Fu() {
  await Promise.resolve(), Mt();
}
function r(e) {
  var t = e.f, n = (t & 2) !== 0, a = !1, i = null;
  if (Oe !== null && !Gr) {
    var s = Ue !== null && (Ue.f & 16384) !== 0;
    if (!s && (en === null || !en.has(e))) {
      a = n && (e.f & 512) === 0 && (Oe.f & 512) !== 0;
      var o = Oe.deps;
      if ((Oe.f & 2097152) !== 0)
        e.rv < jn && (e.rv = jn, Ft === null && o !== null && o[kr] === e ? kr++ : Ft === null ? Ft = [e] : Ft.push(e));
      else {
        i = Oe;
        var l = Oe.edges;
        (l === null || !ia.call(l, e)) && (Oe.edges = l === null ? [e] : [...l, e]), Wo(e, Oe);
      }
    }
  }
  if (hn) {
    var d = Jo(e);
    if (d !== void 0) {
      if (d.e) throw d.v;
      return d.v;
    }
  }
  var f;
  if (n) {
    var v = (
      /** @type {Derived} */
      e
    ), b = (v.f & 32768) === 0;
    if (a && (v.f |= 512), (t & 512) === 0 && !b && tn === 0) {
      tn = 1;
      try {
        tt === null ? Sa(v) : f = ii(v);
      } finally {
        ku();
      }
    } else tt === null ? Sa(v) : f = ii(v);
    if (f !== void 0 && (v.f & 512) === 0 && Oe !== null && !Gr && (Oe.f & 2097152) !== 0) {
      var y = (ea ??= /* @__PURE__ */ new Map()).get(v);
      ea.set(v, y === void 0 || y === f.wv ? f.wv : -1);
    }
    a && !b && (Ao(v), Zo(v));
  } else tt !== null && (f = tt.get(e));
  if (i !== null && Ou(i, e, f === void 0 ? e.wv : f.wv), f !== void 0 && f !== e) {
    if (f.e) throw f.v;
    return f.v;
  }
  if ((e.f & 8388608) !== 0)
    throw e.v;
  return e.v;
}
function Ou(e, t, n) {
  var a = Yo(e), i = a.deps;
  a.dv !== null && (i === null || !ia.call(i, t)) && (a.deps = i === null ? [t] : [...i, t], a.dv.push(n));
}
function Zo(e) {
  if (e.f |= 512, e.edges !== null)
    for (const t of e.edges)
      Wo(t, e), (t.f & 2) !== 0 && (t.f & 512) === 0 && (Ao(
        /** @type {Derived} */
        t
      ), Zo(
        /** @type {Derived} */
        t
      ));
}
function Jo(e) {
  var t = e.wv > wi ? void 0 : Dt?.reverted_values.get(e);
  if ((e.f & 2) === 0) return t;
  var n = (
    /** @type {Derived} */
    e
  ), a = (Dt ?? li()).derived_cache, i = a.get(n);
  if (i !== void 0) return i;
  var s = t ?? tt?.get(n), o = s === void 0 ? (n.f & 67108864) !== 0 : s.assigned, l = s === void 0 && !o ? n.dv : null, d = n.deps ?? [], f = o || l !== null, v = l?.length ?? d.length;
  s ??= {
    v: n.v,
    wv: n.wv,
    e: (n.f & 8388608) !== 0,
    assigned: (n.f & 67108864) !== 0
  };
  for (var b = 0; f && b < v; b++) {
    var y = Xo(d[b]);
    f = l === null ? y <= s.wv : y === l[b];
  }
  return f ? i = s : (xi(n), i = Bo, s.wv < i.wv && !s.e && !i.e && n.equals.call(s, i.v) && (i.wv = s.wv)), a.set(n, i), i;
}
function Xo(e) {
  return (Jo(e) ?? tt?.get(e) ?? e).wv;
}
function Pa(e) {
  var t = Gr;
  try {
    return Gr = !0, e();
  } finally {
    Gr = t;
  }
}
function Iu(e) {
  if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
    if (Nn in e)
      rs(e);
    else if (!Array.isArray(e))
      for (let t in e) {
        const n = e[t];
        typeof n == "object" && n && Nn in n && rs(n);
      }
  }
}
function rs(e, t = /* @__PURE__ */ new Set()) {
  if (typeof e == "object" && e !== null && // We don't want to traverse DOM elements
  !(e instanceof EventTarget) && !t.has(e)) {
    t.add(e), e instanceof Date && e.getTime();
    for (let a in e)
      try {
        rs(e[a], t);
      } catch {
      }
    const n = hi(e);
    if (n !== Object.prototype && n !== Array.prototype && n !== Map.prototype && n !== Set.prototype && n !== Date.prototype) {
      const a = mo(n);
      for (let i in a) {
        const s = a[i].get;
        if (s)
          try {
            s.call(e);
          } catch {
          }
      }
    }
  }
}
function Oi(e) {
  return (tt?.get(e) ?? e).v;
}
function Us(e) {
  var t = hn && e.wv <= wi ? Dt?.reverted_values.get(e) : void 0;
  return (t ?? tt?.get(e) ?? e).v;
}
function hr(e) {
  if (typeof e != "object" || e === null || Nn in e || fo in e)
    return e;
  const t = hi(e);
  if (t !== bo && t !== $l)
    return e;
  var n = /* @__PURE__ */ new Map(), a = za(e), i = /* @__PURE__ */ $(0), s = Hn, o = (d) => {
    if (Hn === s)
      return d();
    var f = Oe, v = Hn;
    rn(null), Ps(s);
    var b = d();
    return rn(f), Ps(v), b;
  };
  a && n.set("length", /* @__PURE__ */ $(
    /** @type {any[]} */
    e.length
  ));
  var l = (d, f) => o(() => {
    var v = f?.writable ? f.value : or, b = /* @__PURE__ */ $(v);
    try {
      b.v = hr(v);
    } catch {
    }
    return b;
  });
  return new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(d, f, v) {
        (!("value" in v) || v.configurable === !1 || v.enumerable === !1 || v.writable === !1) && ql(), ka(i);
        var b = n.get(f);
        return b === void 0 ? o(() => {
          var y = /* @__PURE__ */ $(v.value);
          return n.set(f, y), y;
        }) : Tn(b, v.value, !0), !0;
      },
      deleteProperty(d, f) {
        ka(i);
        var v = n.get(f);
        return v === void 0 && f in d && (v = l(f, Rn(d, f)), n.set(f, v)), v !== void 0 && (Tn(v, or), Is(i)), !0;
      },
      get(d, f, v) {
        if (f === Nn)
          return e;
        var b = n.get(f), y = f in d;
        if (b === void 0 && (!y || Rn(d, f)?.writable) && (b = o(() => {
          var I = hr(y ? d[f] : or), Q = /* @__PURE__ */ $(I);
          return Q;
        }), n.set(f, b)), b !== void 0) {
          var O = r(b);
          return O === or ? void 0 : O;
        }
        return Reflect.get(d, f, v);
      },
      getOwnPropertyDescriptor(d, f) {
        this.has?.(d, f);
        var v = Reflect.getOwnPropertyDescriptor(d, f), b = n.get(f);
        if (b !== void 0) {
          var y = r(b);
          if (y === or)
            return;
          if (v && "value" in v)
            v.value = y;
          else
            return {
              enumerable: !0,
              configurable: !0,
              value: y,
              writable: !0
            };
        }
        return v;
      },
      has(d, f) {
        if (f === Nn)
          return !0;
        var v = n.get(f), b = v === void 0 && Reflect.has(d, f);
        if (v !== void 0 || (Ue !== null || Oe !== null) && (!b || Rn(d, f)?.writable)) {
          v === void 0 && (v = o(() => {
            var O = b ? hr(d[f]) : or, I = /* @__PURE__ */ $(O);
            return I;
          }), n.set(f, v));
          var y = r(v);
          return y !== or;
        }
        return b;
      },
      set(d, f, v, b) {
        ka(i);
        var y = n.get(f), O = f in d;
        if (a && f === "length")
          for (var I = v; I < Oi(
            /** @type {Source<number>} */
            y
          ); I += 1) {
            var Q = n.get(I + "");
            Q === void 0 && I in d && (Q = l(I + "", Rn(d, I)), n.set(I + "", Q)), Q !== void 0 && Tn(Q, or);
          }
        var S = Rn(d, f);
        if (y === void 0)
          (!O || S?.writable) && (y = l(f, S), Tn(y, hr(v)), n.set(f, y));
        else {
          O = Oi(y) !== or;
          var z = o(() => hr(v));
          Tn(y, z);
        }
        if (S?.set && S.set.call(b, v), !O) {
          if (a && typeof f == "string") {
            var L = (
              /** @type {Source<number>} */
              n.get("length")
            ), B = Number(f);
            Number.isInteger(B) && B >= Oi(L) && Tn(L, B + 1);
          }
          Is(i);
        }
        return !0;
      },
      ownKeys(d) {
        r(i);
        var f = Reflect.ownKeys(d).filter((y) => {
          var O = n.get(y);
          return O === void 0 || Us(O) !== or;
        });
        for (var [v, b] of n)
          Us(b) !== or && !(v in d) && f.push(v);
        return f;
      },
      setPrototypeOf() {
        Kl();
      }
    }
  );
}
function js(e) {
  try {
    if (e !== null && typeof e == "object" && Nn in e)
      return e[Nn];
  } catch {
  }
  return e;
}
function Rs(e, t) {
  return Object.is(js(e), js(t));
}
var Hs, Qo = xo, el = xo;
function $u() {
  if (Hs === void 0) {
    Hs = window;
    var e = Element.prototype, t = Node.prototype, n = Text.prototype;
    Qo = Rn(t, "firstChild").get, el = Rn(t, "nextSibling").get, Fs(e) && (e[qi] = void 0, e[co] = null, e[Ki] = void 0, e.__e = void 0), Fs(n) && (n[Wi] = void 0);
  }
}
function Mu(e) {
  return document.createTextNode(e);
}
function Oa() {
  return document.createTextNode("");
}
function aa() {
  return document.createTextNode("");
}
// @__NO_SIDE_EFFECTS__
function yr(e) {
  return (
    /** @type {TemplateNode | null} */
    Qo.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function an(e) {
  return (
    /** @type {TemplateNode | null} */
    el.call(e)
  );
}
function w(e, t) {
  if (!xe)
    return /* @__PURE__ */ yr(e);
  var n = /* @__PURE__ */ yr(ke);
  if (n === null)
    n = /** @type {TemplateNode} */
    nn(ke, Oa());
  else if (t && sn(n) !== $a) {
    var a = Oa();
    return $n(n, a), Tr(a), a;
  }
  return t && yi(
    /** @type {Text} */
    n
  ), Tr(n), n;
}
function de(e, t = !1) {
  if (!xe) {
    var n = /* @__PURE__ */ yr(e);
    return Lu(n) && Gn(n) === "" ? /* @__PURE__ */ an(n) : n;
  }
  if (t) {
    if (sn(ke) !== $a) {
      var a = Oa();
      return ke && $n(ke, a), Tr(a), a;
    }
    yi(
      /** @type {Text} */
      ke
    );
  }
  return ke;
}
function T(e, t = !1) {
  if (!xe)
    return /* @__PURE__ */ yr(e);
  var n = w(e, t);
  return g(e), n;
}
function u(e, t = 1, n = !1) {
  let a = xe ? ke : e;
  for (var i; t--; )
    i = a, a = /** @type {TemplateNode} */
    /* @__PURE__ */ an(a);
  if (!xe)
    return a;
  if (n) {
    if (sn(a) !== $a) {
      var s = Oa();
      return a === null ? i && Bu(i, s) : $n(a, s), Tr(s), s;
    }
    yi(
      /** @type {Text} */
      a
    );
  }
  return Tr(a), a;
}
function tl(e) {
  e.textContent = "";
}
function rl() {
  if (Cn === null) return !1;
  var e = (
    /** @type {Effect} */
    Ue.f
  );
  return (e & 32768) !== 0;
}
function nl(e, t, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(e, { is: n }) : document.createElement(e)
  );
}
function Ia() {
  return document.createDocumentFragment();
}
function zu(e = "") {
  return document.createComment(e);
}
function al(e, t, n = "") {
  if (t.startsWith("xlink:")) {
    e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
    return;
  }
  return e.setAttribute(t, n);
}
function yi(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && sn(t) === $a; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
function Lu(e) {
  return e instanceof Comment;
}
function sn(e) {
  if (e != null)
    return e.nodeType;
}
function Cs(e) {
  return e.nodeName;
}
function As(e) {
  return (
    /** @type {TemplateNode | null} */
    e.lastChild
  );
}
function il(e) {
  return (
    /** @type {TemplateNode | null} */
    e.parentNode
  );
}
function nn(e, t) {
  return e.appendChild(t);
}
function $n(e, t) {
  e.before(t);
}
function Bu(e, t) {
  e.after(t);
}
function Ss(e) {
  e.remove();
}
function Pu(e, t) {
  return (
    /** @type {ChildNode} */
    e.removeChild(t)
  );
}
function Vu(e, t) {
  e.nodeValue = t;
}
function Gn(e) {
  return e.nodeValue;
}
function ki(e, t) {
  return e.getAttribute(t);
}
function Ti(e, t) {
  e.removeAttribute(t);
}
function ns(e, t) {
  return e.hasAttribute(t);
}
function Yu(e, t) {
  e.innerHTML = t;
}
function sl(e, t) {
  return document.importNode(e, t);
}
function ol(e, t, n, a) {
  e.addEventListener(t, n, a);
}
function Uu(e, t, n, a) {
  e.removeEventListener(t, n, a);
}
function ju(e, t, n, a) {
  e.style.setProperty(t, n, a);
}
function Hu(e, t) {
  e.style.removeProperty(t);
}
function Gu(e, t) {
  e.style.cssText = t;
}
function qu(e, t, n) {
  e.classList.toggle(t, n);
}
$u();
const Ku = "5";
typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(Ku);
const Wu = ':host{display:block}.bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.bar.start{justify-content:flex-start;gap:8px}.tabs{display:flex;gap:6px;flex-wrap:wrap}.tab{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid transparent;background:transparent;color:var(--nx-muted, #697584);font:inherit;cursor:pointer}.tab:hover{color:var(--nx-ink, #18222e)}.tab.active{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);font-weight:600}.panel{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px}h2,h3{margin:0 0 10px;font-size:1.05rem}.detail-title{font-size:1.2rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:14px}.card{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);display:flex;flex-direction:column;gap:2px;color:var(--nx-muted, #697584)}.num{font-size:1.8rem;font-weight:700;color:var(--nx-ink, #18222e)}.kv{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:6px 18px;margin:0}.kv dt{color:var(--nx-muted, #697584)}.kv dd{margin:0;overflow-wrap:anywhere}.mono{font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.9em}.muted{color:var(--nx-muted, #697584)}.small{font-size:.85em;margin:8px 0 0}.list{margin:0;padding-left:18px}.badge{display:inline-block;padding:2px 10px;border-radius:99px;font-size:.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e)}.badge.ok{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854)}.badge.warn{background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117)}.badge.bad{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e)}.meters{display:grid;gap:14px;margin-bottom:14px}.meter{height:10px;border-radius:99px;background:var(--nx-line, #e2e7ec);overflow:hidden;margin-top:4px}.meter span{display:block;height:100%;background:var(--nx-accent, #286854)}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top}th{color:var(--nx-muted, #697584);font-weight:600;font-size:.85rem}.link{display:inline-flex;align-items:flex-start;background:none;border:0;padding:0;min-height:44px;font:inherit;font-weight:600;color:var(--nx-accent, #286854);cursor:pointer;text-align:left}.link:hover{text-decoration:underline}.alert{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px}.alert p{margin:0 0 8px}.btn{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer}.btn:hover{border-color:var(--nx-accent, #286854)}.btn:focus-visible,.tab:focus-visible,.link:focus-visible,select:focus-visible,.log:focus-visible{outline:2px solid var(--nx-accent, #286854);outline-offset:2px}.tail{display:flex;align-items:center;gap:8px;color:var(--nx-muted, #697584)}select{min-height:36px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;padding:0 8px}.log{margin:10px 0 0;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--nx-bg, #f5f6f8);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius-sm, 8px);padding:12px;font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.85rem}.app-row{overflow-wrap:anywhere}.app-row .link{align-items:center;font-size:1.04rem;overflow-wrap:anywhere}.identity,.controls,.symbol,.launch{display:flex;align-items:center;gap:10px}.identity,.identity>div{min-width:0}.controls{flex-wrap:wrap;margin-top:12px}.symbol{width:44px;height:44px;flex-shrink:0;justify-content:center;color:var(--nx-accent);background:var(--nx-soft);border-radius:var(--nx-radius-sm,8px)}.launch{text-decoration:none;color:var(--nx-accent);font-weight:600;box-sizing:border-box}.danger{color:var(--nx-red,#b3261e)}.confirm{padding:14px;margin-top:12px;background:var(--nx-bg);border-radius:var(--nx-radius-sm,8px)}.confirm input{display:block;margin-top:6px;max-width:100%;width:28em;box-sizing:border-box;padding:10px;border:1px solid var(--nx-line);border-radius:8px;font:inherit;color:inherit;background:var(--nx-panel)}button:disabled{opacity:.55;cursor:default}.check-row{border-top:1px solid var(--nx-line);margin-top:12px;padding-top:12px;overflow-wrap:anywhere}.check-row .controls,.controls .small{margin-top:0}.tabs{position:relative}.submenu{position:absolute;top:calc(100% + 4px);left:0;z-index:5;display:grid;min-width:205px;background:var(--nx-panel);border:1px solid var(--nx-line);border-radius:12px;padding:6px;box-shadow:0 10px 24px #13263c1a}.submenu button{text-align:left}.submenu button:hover,.picks button[aria-pressed=true]{background:var(--nx-soft);color:var(--nx-accent)}.toolbar,.groupbar,.tools,.foot,.tagline,.picks,.summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.toolbar input{flex:1 1 230px}.toolbar select{min-height:44px;max-width:100%}input{box-sizing:border-box;font:inherit;color:inherit;min-width:0;max-width:100%;border:1px solid var(--nx-line);border-radius:8px;background:var(--nx-panel);padding:10px 12px;min-height:44px}.summary{font-size:.84rem;margin:12px 0 16px}.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,302px),1fr));gap:14px;align-items:start}.tile{display:flex;flex-direction:column;gap:12px;margin:0;padding:16px 16px 4px;min-width:0}.tile .row{flex-wrap:nowrap;align-items:flex-start}.tile .link{min-height:24px;color:inherit;max-width:100%}.tile .symbol{font-size:1.55rem}.tile .badge{flex-shrink:0}.subtitle{font-size:.83rem;margin-top:3px}.foot{min-height:26px;font-size:.86rem;justify-content:space-between}.foot:empty{display:none}.foot .small{margin:0;font-size:inherit}.groupbar{margin:22px 0 10px;font-size:1rem}.groupbar:after{content:"";height:1px;background:var(--nx-line);flex:1;order:1}.groupbar .plain{order:2}.groupname,.plain,.tagline button{background:none;color:inherit;border:none;cursor:pointer;font:inherit;padding:0;overflow-wrap:anywhere}.groupname{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-weight:650;min-height:38px;min-width:0}.groupname:disabled{opacity:1}.tools{border-top:1px solid var(--nx-line);justify-content:space-between;gap:4px}.plain,.tagline button{font-size:.82rem;color:var(--nx-muted);min-height:38px}.plain:hover,.tagline button:hover,.tagline button[aria-pressed=true]{color:var(--nx-accent);text-decoration:underline}.tagline button{min-height:24px;background:var(--nx-bg);border-radius:6px;padding:2px 7px;max-width:100%}button.badge{cursor:pointer;border:none;min-height:26px}.extra{line-height:1.6;font-size:.9rem}.tile .controls{margin:0 0 12px;gap:6px}.tile .btn{font-size:.87rem;padding:0 10px}dialog{background:var(--nx-panel);color:var(--nx-ink);padding:22px;border:1px solid var(--nx-line);border-radius:16px;box-sizing:border-box;width:min(480px,94vw);max-height:90dvh;overflow:auto;overflow-wrap:anywhere}dialog::backdrop{background:#12233573}dialog label{display:grid;gap:6px;margin-top:14px;font-weight:550}dialog input,dialog select{font-weight:400;width:100%}.picks{margin-top:8px;gap:6px}.picks .btn{min-height:36px;padding:0 9px;font-size:.93rem}.primary{color:var(--nx-panel);background:var(--nx-accent)}@media(max-width:600px){.toolbar input{flex-basis:100%}.toolbar>*{flex:auto}.bar .btn,.tab,.toolbar .btn{padding:0 10px;font-size:.9rem}.plain{min-height:44px}.kv{grid-template-columns:1fr}.groupname{gap:6px}.tile{padding:12px 12px 2px}}dialog fieldset{margin:16px 0 0;padding:8px 12px;border:1px solid var(--nx-line);border-radius:8px;min-width:0}.members{max-height:24vh;overflow:auto}.members label{display:flex;align-items:center;margin:0;font-weight:400;cursor:pointer;min-height:36px}.members input{width:18px;height:18px;min-height:18px;flex-shrink:0;accent-color:var(--nx-accent)}.preferences,.modes,.markers,.usage,.pins,.sortline,.mini{display:flex;align-items:center}.preferences,.pins,.usage{flex-wrap:wrap;gap:10px}.preferences{justify-content:space-between;padding:10px}.modes{gap:2px;background:var(--nx-bg);border-radius:10px;padding:3px;flex-wrap:wrap}.modes .tab{padding:0 12px;min-height:36px;font-size:.88rem}.modes [aria-pressed=true],.toolbar [aria-pressed=true]{color:var(--nx-accent);background:var(--nx-soft);font-weight:600}.markers{flex:none;gap:1px}.markers .badge{margin-left:5px}.mini,.grip{color:var(--nx-muted);background:none;border:0;border-radius:6px;cursor:pointer;font:inherit;min-height:30px}.mini{justify-content:center;min-width:28px;padding:0 4px;font-size:1.15rem}.mini:hover,.mini[aria-pressed=true],.grip:hover{background:var(--nx-soft);color:var(--nx-accent)}.star[aria-pressed=true]{color:var(--nx-amber);background:var(--nx-amberbg)}.pins{font-size:.87rem;margin:14px 0}.pins .btn{min-height:36px;max-width:100%;overflow-wrap:anywhere;padding:0 12px}.pins span{color:var(--nx-muted);font-size:.72rem}.pins .online{color:var(--nx-accent)}.grip{cursor:grab;font-size:.88rem}.sortline{border-bottom:1px dashed var(--nx-line);padding-bottom:5px;gap:6px}.sortline .grip{margin-right:auto}.sorting .groupbar{border:1px dashed var(--nx-line);border-radius:10px;padding:6px}.sorting .target{outline:2px solid var(--nx-accent);background:var(--nx-soft)}.symbol img{width:36px;height:36px;object-fit:contain}.groupname img{vertical-align:middle}.usage{font-size:.8rem;color:var(--nx-muted);font-variant-numeric:tabular-nums;gap:5px 12px}.usage b{font-weight:550;color:var(--nx-ink)}.tile .identity{flex:1}.tile .subtitle,.tile .identity .link{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tile .identity>div{flex:1}.tiles{grid-template-columns:repeat(auto-fill,minmax(min(100%,345px),1fr))}.compact .tiles,.listing .tiles{grid-template-columns:minmax(0,1fr);gap:6px}.listing .tile,.compact .tile{display:grid;grid-template-columns:minmax(310px,1.3fr) minmax(110px,.7fr) minmax(240px,1fr);align-items:center;padding:12px 16px;gap:6px 16px}.listing .tile>.row,.compact .tile>.row{grid-column:1;grid-row:1;align-items:center}:is(.listing,.compact) .foot{grid-column:2;grid-row:1;justify-content:flex-start}:is(.listing,.compact) .tools{grid-column:3;grid-row:1;justify-content:flex-end;gap:12px;border:0}:is(.listing,.compact) .tile>:is(.controls,.confirm,.extra,.sortline){grid-column:1/-1}:is(.listing,.compact) .usage{grid-column:2/-1}.listing .tagline{grid-column:1}.compact .tile{padding:5px 12px;border-radius:9px}.compact .tile .symbol{width:30px;height:30px;font-size:1.15rem}.compact .tile .symbol img,.compact .tile .symbol svg{width:22px;height:22px}.compact .tile .subtitle,.compact .tagline{display:none}.compact .tile .link{font-size:.92rem}.compact .tile .plain{min-height:30px}.compact .tiles{gap:3px}@media(max-width:1080px){:is(.listing,.compact) .tile{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}:is(.listing,.compact) .tools{grid-column:2;grid-row:1}:is(.listing,.compact) .foot{grid-column:1;grid-row:auto}:is(.listing,.compact) .usage{grid-column:2}.listing .tagline{grid-column:1/-1}}@media(max-width:880px){:is(.listing,.compact) .tile{display:flex;align-items:stretch}:is(.listing,.compact) .tools{justify-content:space-between;gap:4px}.compact .tools .plain{min-height:34px}}@media(max-width:480px){.modes .tab{padding:0 9px}.tile .symbol{width:32px;height:32px;font-size:1.25rem}.tile .symbol img{width:28px;height:28px}.tile .row,.tile .identity{gap:6px}.tile .badge{font-size:.74rem;padding:3px 6px}.markers .badge{margin-left:2px}.tile .identity .link{white-space:normal;text-overflow:clip}}.toolbar{margin-bottom:10px}.fold{margin-top:5px}.fold+div .groupbar:first-child{margin-top:4px}@media(max-width:880px){.compact .tile{display:grid;grid-template-columns:1fr auto;gap:3px 8px;padding:8px 10px}.compact .tile>.row,.compact .usage,.compact .tools.opened{grid-column:1/-1}.compact .tools:not(.opened) .plain:not(:last-child){display:none}.compact .tools:not(.opened){grid-row:3;grid-column:2}.compact .foot{grid-row:3}.compact .tools.opened{grid-row:auto}.compact .usage{font-size:.77rem}}.group-dialog h3{margin:18px 0 6px;font-size:15px}.group-dialog p{margin:8px 0 16px;line-height:1.55}.group-dialog>.controls{margin-top:22px;justify-content:flex-end}.group-dialog select{min-width:0}.markers input[type=checkbox]{width:18px;height:18px;accent-color:var(--nx-accent);cursor:pointer}';
let ga = null;
function Zu(e) {
  e && (ga || (ga = new CSSStyleSheet(), ga.replaceSync(Wu)), e.adoptedStyleSheets.includes(ga) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, ga]));
}
function Ju(e) {
  return class extends e {
    constructor() {
      super(), Zu(this.$$shadowRoot ?? this.shadowRoot);
    }
  };
}
const Xu = ["touchstart", "touchmove"];
function Qu(e) {
  return Xu.includes(e);
}
const xa = /* @__PURE__ */ Symbol("events"), Qa = /* @__PURE__ */ Symbol("propagation stopped at"), ll = /* @__PURE__ */ new Set(), as = /* @__PURE__ */ new Set();
function ed(e, t, n, a = {}) {
  function i(...s) {
    var o = (
      /** @type {Event} */
      s[0]
    );
    if (a.capture || is.call(t, o), a.capture || o[Qa] !== t)
      return Lo(() => n?.call(this, o));
  }
  return ol(t, e, i, a), i;
}
function wn(e, t, n, a, i) {
  var s = { capture: a, passive: i }, o = ed(e, t, n, s);
  // if there's a renderer we will never add to body, window or document.
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && ps(() => {
    Uu(t, e, o, s);
  });
}
function P(e, t, n) {
  (t[xa] ??= {})[e] = n;
}
function Ns(e) {
  for (var t = 0; t < e.length; t++)
    ll.add(e[t]);
  for (var n of as)
    n(e);
}
const Ja = /* @__PURE__ */ new Map();
function td(e) {
  var t = /* @__PURE__ */ new Set(), n = (a) => {
    for (var i = 0; i < a.length; i++) {
      var s = a[i];
      if (!t.has(s)) {
        t.add(s);
        var o = Qu(s);
        for (const f of [e, document]) {
          var l = Ja.get(f);
          l === void 0 && (l = /* @__PURE__ */ new Map(), Ja.set(f, l));
          var d = l.get(s);
          d === void 0 ? (f.addEventListener(s, is, { passive: o }), l.set(s, 1)) : l.set(s, d + 1);
        }
      }
    }
  };
  return n(pi(ll)), as.add(n), () => {
    for (var a of t)
      for (const o of [e, document]) {
        var i = (
          /** @type {Map<string, number>} */
          Ja.get(o)
        ), s = (
          /** @type {number} */
          i.get(a)
        );
        --s == 0 ? (o.removeEventListener(a, is), i.delete(a), i.size === 0 && Ja.delete(o)) : i.set(a, s);
      }
    as.delete(n);
  };
}
let Ii = null, $i = !1;
function is(e) {
  var t = this, n = e.cancelBubble;
  if (!(n && e[Qa] === t)) {
    n || delete e[Qa];
    var a = (
      /** @type {Node} */
      t.ownerDocument
    ), i = e.type, s = e.composedPath?.() || [], o = (
      /** @type {null | Element} */
      s[0] || e.target
    );
    Ii = e, $i || ($i = !0, setTimeout(() => {
      $i = !1, Ii = null;
    }));
    var l = 0, d = Ii === e && e[xa];
    if (d) {
      var f = s.indexOf(d);
      if (f !== -1 && (t === document || t === /** @type {any} */
      window)) {
        e[xa] = t;
        return;
      }
      var v = s.indexOf(t);
      if (v === -1)
        return;
      f <= v && (l = f);
    }
    if (o = /** @type {Element} */
    s[l] || e.target, o !== t) {
      Aa(e, "currentTarget", {
        configurable: !0,
        get() {
          return o || a;
        }
      });
      var b = Oe, y = Ue;
      rn(null), In(null);
      try {
        for (var O, I = []; o !== null && o !== t; ) {
          try {
            var Q = o[xa]?.[i];
            Q != null && (!/** @type {any} */
            o.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e.target === o) && Q.call(o, e);
          } catch (S) {
            O ? I.push(S) : O = S;
          }
          if (e.cancelBubble) {
            n || (e[Qa] = t);
            break;
          }
          l++, o = l < s.length ? (
            /** @type {Element} */
            s[l]
          ) : null;
        }
        if (O) {
          for (let S of I)
            queueMicrotask(() => {
              throw S;
            });
          throw O;
        }
      } finally {
        o = null, e[xa] = t, delete e.currentTarget, rn(b), In(y);
      }
    }
  }
}
const rd = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function nd(e) {
  return (
    /** @type {string} */
    rd?.createHTML(e) ?? e
  );
}
function ul(e) {
  var t = nl("template");
  return Yu(t, nd(e.replaceAll("<!>", "<!---->"))), t.content;
}
function qr(e, t) {
  var n = (
    /** @type {Effect} */
    Ue
  );
  n.nodes === null && (n.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function h(e, t) {
  var n = (t & _o) !== 0, a, i = !e.startsWith("<!>");
  return () => {
    if (xe)
      return qr(ke, null), ke;
    a === void 0 && (a = ul(i ? e : "<!>" + e), n || (a = /** @type {TemplateNode} */
    /* @__PURE__ */ yr(a)));
    var s = (
      /** @type {TemplateNode} */
      sl(a, !0)
    );
    if (n) {
      var o = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ yr(s)
      ), l = (
        /** @type {TemplateNode} */
        As(s)
      );
      qr(o, l);
    } else
      qr(s, s);
    return s;
  };
}
// @__NO_SIDE_EFFECTS__
function ad(e, t, n = "svg") {
  var a = !e.startsWith("<!>"), i = (t & _o) !== 0, s = `<${n}>${a ? e : "<!>" + e}</${n}>`, o;
  return () => {
    if (xe)
      return qr(ke, null), ke;
    if (!o) {
      var l = (
        /** @type {DocumentFragment} */
        ul(s)
      ), d = (
        /** @type {Element} */
        /* @__PURE__ */ yr(l)
      );
      if (i)
        for (o = Ia(); /* @__PURE__ */ yr(d); )
          nn(
            o,
            /** @type {TemplateNode} */
            /* @__PURE__ */ yr(d)
          );
      else
        o = /** @type {Element} */
        /* @__PURE__ */ yr(d);
    }
    var f = (
      /** @type {TemplateNode} */
      sl(o, !0)
    );
    if (i) {
      var v = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ yr(f)
      ), b = (
        /** @type {TemplateNode} */
        As(f)
      );
      qr(v, b);
    } else
      qr(f, f);
    return f;
  };
}
// @__NO_SIDE_EFFECTS__
function on(e, t) {
  return /* @__PURE__ */ ad(e, t, "svg");
}
function yn(e = "") {
  if (!xe) {
    var t = Mu(e + "");
    return qr(t, t), t;
  }
  var n = ke;
  return sn(n) !== $a ? ($n(n, n = Oa()), Tr(n)) : yi(
    /** @type {Text} */
    n
  ), qr(n, n), n;
}
function Vn() {
  if (xe)
    return qr(ke, null), ke;
  var e = Ia(), t = zu(""), n = aa();
  return nn(e, t), nn(e, n), qr(t, n), e;
}
function c(e, t) {
  if (xe) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      Ue
    );
    ((n.f & 32768) === 0 || n.nodes.end === null) && (n.nodes.end = ke), _i();
    return;
  }
  e !== null && $n(
    e,
    /** @type {Node} */
    t
  );
}
var id = 589824;
class sd {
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
  #r = xe ? ke : null;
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
  #o = null;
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
  #d = [];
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
  constructor(t, n, a, i) {
    this.#e = t, this.#t = n, this.#a = (s) => {
      var o = (
        /** @type {Effect} */
        Ue
      );
      o.b = this, o.f |= 128, a(s);
    }, this.parent = /** @type {Effect} */
    Ue.b, this.transform_error = i ?? this.parent?.transform_error ?? ((s) => s), this.#i = gs(() => {
      if (xe) {
        const s = fs(
          /** @type {TemplateNode} */
          this.#r
        );
        if (_i(), s.startsWith(Zi)) {
          const l = JSON.parse(s.slice(Zi.length));
          this.#f(l);
        } else
          this.#v();
      } else
        this.#h();
    }, id), xe && (this.#e = ke);
  }
  #v() {
    var t = xe;
    try {
      this.#s = Fn(() => this.#a(this.#e));
    } catch (n) {
      t && Qr(!0), this.error(n);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #f(t) {
    const n = this.#t.failed, { reset: a, invoke_onerror: i } = this.#p(t);
    ra(i), n && (this.#o = Fn(() => {
      n(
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
  #p(t) {
    var n = !1, a = !1;
    const i = () => {
      if (!this.#c()) {
        if (n) {
          Ol();
          return;
        }
        n = !0, a && Zl(), this.#o !== null && na(this.#o, () => {
          this.#o = null;
        }), this.#g(() => {
          this.#h();
        });
      }
    };
    return { reset: i, invoke_onerror: () => {
      if (!this.#c())
        try {
          a = !0, this.#t.onerror?.(t, i), a = !1;
        } catch (o) {
          gi(o, this.#i && this.#i.parent);
        }
    } };
  }
  #c() {
    return (this.#i.f & 33570816) !== 0;
  }
  #E() {
    this.#t.pending;
  }
  #h() {
    try {
      this.local_pending_count = 0, this.#s = Fn(() => {
        this.#a(this.#e);
      });
      const a = cs ? this.#t.pending : void 0;
      var t = Kr.ensure(), n;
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
    this.#d.push(t);
  }
  /**
   * @template T
   * @param {() => T} fn
   */
  #g(t) {
    var n = Ue, a = Oe, i = lr;
    In(this.#i), rn(this.#i), ai(this.#i.ctx);
    try {
      return Kr.ensure(), t();
    } finally {
      In(n), rn(a), ai(i);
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
    this.is_pending = !1, this.#n && na(this.#n, () => {
      this.#n = null;
    }), this.#u && ($n(this.#e, this.#u), this.#u = null);
  }
  /**
   * @param {Effect[]} queue
   */
  queue_effects(t) {
    for (const n of this.#d)
      gr(n, 2048), t.push(n);
    this.#d.length = 0;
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
  #x(t) {
  }
}
function E(e, t) {
  var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
  n !== /** @type {any} */
  (e[Wi] ??= Gn(e)) && (e[Wi] = n, Vu(e, `${n}`));
}
function dl(e, t) {
  return fl(e, t);
}
function od(e, t) {
  t.intro = t.intro ?? !1;
  const n = t.target, a = xe, i = ke;
  try {
    for (var s = /* @__PURE__ */ yr(n); s && (sn(s) !== Ma || Gn(s) !== po); )
      s = /* @__PURE__ */ an(s);
    if (!s)
      throw On;
    Qr(!0), Tr(
      /** @type {Comment} */
      s
    );
    const o = fl(e, { ...t, anchor: s });
    return Qr(!1), /**  @type {Exports} */
    o;
  } catch (o) {
    if (o instanceof Error && o.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw o;
    return o !== On && console.warn("Failed to hydrate: ", o), t.recover === !1 && Gl(), tl(n), Qr(!1), dl(e, t);
  } finally {
    Qr(a), Tr(i);
  }
}
function fl(e, t) {
  return ld(e, t);
}
function ld(e, { target: t, anchor: n, props: a = {}, events: i, context: s, intro: o = !0, transformError: l, renderer: d }) {
  var f = void 0, v = Eu(() => {
    var b = n ?? /** @type {Text} */
    nn(
      /** @type {Node} */
      t,
      aa()
    );
    new sd(
      /** @type {TemplateNode} */
      b,
      {
        pending: () => {
        }
      },
      (O) => {
        mi({});
        var I = (
          /** @type {ComponentContext} */
          lr
        );
        if (s && (I.c = s), i && (a.$$events = i), xe && qr(
          /** @type {TemplateNode} */
          O,
          null
        ), f = e(O, a) || _s(), xe && (Ue.nodes.end = ke, ke === null || sn(ke) !== Ma || Gn(ke) !== ds))
          throw vi(), On;
        bi();
      },
      l
    );
    var y = d ? null : td(
      /** @type {EventTarget} */
      t
    );
    return () => {
      if (y?.(), b !== n) {
        var O = il(
          /** @type {Node} */
          b
        );
        O && Pu(
          O,
          /** @type {ChildNode} */
          b
        );
      }
    };
  });
  return ss.set(f, v), f;
}
let ss = /* @__PURE__ */ new WeakMap();
function ud(e, t) {
  const n = ss.get(e);
  return n ? (ss.delete(e), n(t)) : Promise.resolve();
}
class dd {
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
  constructor(t, n = !0) {
    this.anchor = t, this.#i = n, this.#s = Co;
  }
  /**
   * @param {Batch} batch
   */
  #n = (t) => {
    if (this.#e.has(t)) {
      var n = (
        /** @type {Key} */
        this.#e.get(t)
      ), a = this.#r.get(n);
      if (a)
        di(a), this.#a.delete(n);
      else {
        var i = this.#t.get(n);
        i && (di(i.effect), this.#r.set(n, i.effect), this.#t.delete(n), Ss(
          /** @type {ChildNode} */
          As(i.fragment)
        ), $n(this.anchor, i.fragment), a = i.effect, a.f &= -33554433);
      }
      this.#o(t);
      for (const [s, o] of this.#r) {
        if (s === n || this.#a.has(s)) continue;
        const l = () => {
          if (Array.from(this.#e.values()).includes(s)) {
            var f = Ia();
            Mo(o, f), nn(f, aa()), this.#t.set(s, { effect: o, fragment: f });
          } else
            Mr(o);
          this.#a.delete(s), this.#r.delete(s);
        };
        this.#i || !a ? (this.#a.add(s), na(o, l, !1)) : l();
      }
    }
  };
  /**
   * @param {Batch} batch
   */
  #o = (t) => {
    for (const a of this.#e.keys())
      (a === t || !a.linked) && this.#e.delete(a);
    const n = Array.from(this.#e.values());
    for (const [a, i] of this.#t)
      n.includes(a) || (Mr(i.effect), this.#t.delete(a));
  };
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, n) {
    var a = (
      /** @type {Batch} */
      et
    ), i = rl();
    if (n && !this.#r.has(t) && !this.#t.has(t))
      if (i) {
        var s = Ia(), o = aa();
        nn(s, o);
        var l = Fn(() => n(o));
        l.f |= 33554432, a.unskip_new_effect(l), this.#t.set(t, { effect: l, fragment: s });
      } else
        this.#r.set(
          t,
          Fn(() => n(this.anchor))
        );
    if (this.#e.set(a, t), i) {
      for (const [f, v] of this.#r)
        f === t ? a.unskip_effect(v) : a.skip_effect(v);
      for (const [f, v] of this.#t)
        f === t ? a.unskip_effect(v.effect) : a.skip_effect(v.effect);
      a.oncommit(this.#n), a.ondiscard(this.#o);
    } else if (xe && (this.anchor = ke), this.#n(a), a !== null && a.has_skipped_branches) {
      var d = this.#r.get(t);
      d !== void 0 && a.unskip_effect(d);
    }
  }
}
function fd(e) {
  lr === null && Pl(), Hr(() => {
    const t = Pa(e);
    if (typeof t == "function") return (
      /** @type {() => void} */
      t
    );
  });
}
function C(e, t, n = !1) {
  var a;
  xe && (a = ke, _i());
  var i = new dd(e), s = n ? 65536 : 0;
  function o(l, d) {
    if (xe) {
      var f = fs(
        /** @type {TemplateNode} */
        a
      );
      if (l !== parseInt(f.substring(1))) {
        var v = Ji();
        Tr(v), i.anchor = v, Qr(!1), i.ensure(l, d), Qr(!0);
        return;
      }
    }
    i.ensure(l, d);
  }
  gs(() => {
    var l = !1;
    t((d, f = 0) => {
      l = !0, o(f, d);
    }), l || o(-1, null);
  }, s);
}
const Gs = [...` 	
\r\f \v\uFEFF`];
function cd(e, t, n) {
  var a = e == null ? "" : "" + e;
  if (t && (a = a ? a + " " + t : t), n) {
    for (var i of Object.keys(n))
      if (n[i])
        a = a ? a + " " + i : i;
      else if (a.length)
        for (var s = i.length, o = 0; (o = a.indexOf(i, o)) >= 0; ) {
          var l = o + s;
          (o === 0 || Gs.includes(a[o - 1])) && (l === a.length || Gs.includes(a[l])) ? a = (o === 0 ? "" : a.substring(0, o)) + a.substring(l + 1) : o = l;
        }
  }
  return a === "" ? null : a;
}
function qs(e, t = !1) {
  var n = t ? " !important;" : ";", a = "";
  for (var i of Object.keys(e)) {
    var s = e[i];
    s != null && s !== "" && (a += " " + i + ": " + s + n);
  }
  return a;
}
function vd(e, t) {
  if (t) {
    var n = "", a, i;
    return Array.isArray(t) ? (a = t[0], i = t[1]) : a = t, a && (n += qs(a)), i && (n += qs(i, !0)), n = n.trim(), n === "" ? null : n;
  }
  return String(e);
}
function wt(e, t) {
  return t;
}
function _d(e, t, n) {
  for (var a = [], i = t.length, s, o = 0; o < i; o++) {
    let v = t[o];
    na(
      v,
      () => {
        if (s) {
          if (s.pending.delete(v), s.done.add(v), s.pending.size === 0) {
            var b = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            os(e, pi(s.done)), b.delete(s), b.size === 0 && (e.outrogroups = null);
          }
        } else
          a.push(v);
      },
      !1
    );
  }
  if (a.length === i) {
    var l = n !== null && e.pending.size === 0;
    if (l) {
      var d = (
        /** @type {Element} */
        n
      ), f = (
        /** @type {Element} */
        il(d)
      );
      tl(f), nn(f, d), e.items.clear();
    }
    os(e, t, !l);
  } else {
    s = {
      pending: new Set(t),
      done: new Set(a)
    };
    for (const v of a)
      s.pending.delete(v);
    (e.outrogroups ??= /* @__PURE__ */ new Set()).add(s);
  }
}
function cl(e) {
  var t = /* @__PURE__ */ new Set();
  for (const n of e.pending.values())
    for (const a of n)
      t.add(
        /** @type {EachItem} */
        e.items.get(a).e
      );
  return t;
}
function os(e, t, n = !0) {
  for (var a = e.pending.size > 0 ? cl(e) : void 0, i = 0; i < t.length; i++) {
    var s = t[i];
    if (a?.has(s)) {
      s.f |= 33554432;
      const o = Ia();
      Mo(s, o), s !== e.effect.last && (jr(e, s.prev, s.next), jr(e, e.effect.last, s), jr(e, s, null));
    } else
      Mr(t[i], n);
  }
}
function pd(e, t) {
  if (e.outrogroups !== null) {
    for (const n of e.outrogroups)
      if (n.pending.has(t) || n.done.has(t)) return !0;
  }
  return !1;
}
var Ks = /* @__PURE__ */ new WeakMap(), Ws = {};
function Zs() {
  var e = Ks.get(Ws);
  if (e) return e;
  var t = aa();
  return Ks.set(Ws, t), t;
}
function Je(e, t, n, a, i, s = null) {
  var o = e, l = /* @__PURE__ */ new Map(), d = (t & vo) !== 0;
  if (d) {
    var f = (
      /** @type {Element} */
      e
    );
    o = xe ? Tr(/* @__PURE__ */ yr(f)) : (
      /** @type {Text} */
      nn(f, aa())
    );
  }
  xe && _i();
  var v = null, b = /* @__PURE__ */ au(() => {
    var B = n();
    return (
      /** @type {V[]} */
      za(B) ? B : B == null ? [] : pi(B)
    );
  }), y = /* @__PURE__ */ new Map(), O = !0;
  function I(B) {
    if ((L.effect.f & 16384) === 0) {
      L.pending.delete(B);
      var j = r(b);
      L.fallback = v, hd(L, j, o, t, a), v !== null && (j.length === 0 ? (v.f & 33554432) === 0 ? di(v) : (v.f ^= 33554432, wa(v, null, o)) : na(v, () => {
        v = null;
      })), S();
    }
  }
  function Q(B) {
    L.pending.delete(B), (L.effect.f & 16384) === 0 && S();
  }
  function S() {
    for (var B, j = L.effect.last; j !== null; ) {
      var bt = j.prev;
      if ((j.f & 32) !== 0 && j !== v) {
        if ((j.f & 33554432) === 0) break;
        B ??= cl(L), !B.has(j) && !pd(L, j) && Mr(j);
      }
      j = bt;
    }
  }
  var z = gs(() => {
    var B = (
      /** @type {V[]} */
      r(b)
    ), j = B.length;
    let bt = !1;
    if (xe) {
      var zt = fs(o) === ho;
      zt !== (j === 0) && (o = Ji(), Tr(o), Qr(!1), bt = !0);
    }
    for (var Ie = /* @__PURE__ */ new Set(), be = (
      /** @type {Batch} */
      et
    ), Re = rl(), st = 0; st < j; st += 1) {
      xe && sn(ke) === Ma && Gn(ke) === ds && (o = /** @type {Comment} */
      ke, bt = !0, Qr(!1));
      var qe = B[st], ur = a(qe, st), _t = O ? null : l.get(ur);
      _t ? (_t.v && oi(_t.v, qe), _t.i && oi(_t.i, st), Re && be.unskip_effect(_t.e)) : (_t = gd(
        l,
        O ? o : Zs(),
        qe,
        ur,
        st,
        i,
        t,
        n
      ), O || (_t.e.f |= 33554432, Re && be.unskip_new_effect(_t.e)), l.set(ur, _t)), Ie.add(ur);
    }
    if (j === 0 && s && !v && (O ? v = Fn(() => s(o)) : (v = Fn(() => s(Zs())), v.f |= 33554432, Re && be.unskip_new_effect(v))), Re && v !== null && (j === 0 ? be.unskip_effect(v) : be.skip_effect(v)), j > Ie.size && Vl(), xe && j > 0 && Tr(Ji()), !O) {
      if (y.set(be, Ie), Re) {
        for (const [dr, nr] of l)
          Ie.has(dr) || be.skip_effect(nr.e);
        be.oncommit(I), be.ondiscard(Q);
      } else if (I(be), be !== null && be.has_skipped_branches) {
        for (const dr of Ie) {
          var Xt = l.get(dr);
          Xt !== void 0 && be.unskip_effect(Xt.e);
        }
        j === 0 && v !== null && be.unskip_effect(v);
      }
    }
    bt && Qr(!0), r(b);
  }), L = { effect: z, flags: t, items: l, pending: y, outrogroups: null, fallback: v };
  O = !1, xe && (o = ke);
}
function ma(e) {
  for (; e !== null && (e.f & 32) === 0; )
    e = e.next;
  return e;
}
function hd(e, t, n, a, i) {
  var s = (a & Al) !== 0, o = t.length, l = e.items, d = ma(e.effect.first), f, v = null, b, y = [], O = [], I, Q, S, z;
  if (s)
    for (z = 0; z < o; z += 1)
      I = t[z], Q = i(I, z), S = /** @type {EachItem} */
      l.get(Q).e, (S.f & 33554432) === 0 && (S.nodes?.a?.measure(), (b ??= /* @__PURE__ */ new Set()).add(S));
  for (z = 0; z < o; z += 1) {
    if (I = t[z], Q = i(I, z), S = /** @type {EachItem} */
    l.get(Q).e, e.outrogroups !== null)
      for (const qe of e.outrogroups)
        qe.pending.delete(S), qe.done.delete(S);
    if ((S.f & 8192) !== 0 && (di(S), s && (S.nodes?.a?.unfix(), (b ??= /* @__PURE__ */ new Set()).delete(S))), (S.f & 33554432) !== 0)
      if (S.f ^= 33554432, S === d)
        wa(S, null, n);
      else {
        var L = v ? v.next : d;
        S === e.effect.last && (e.effect.last = S.prev), S.prev && (S.prev.next = S.next), S.next && (S.next.prev = S.prev), jr(e, v, S), jr(e, S, L), wa(S, L, n), v = S, y = [], O = [], d = ma(v.next);
        continue;
      }
    if (S !== d) {
      if (f !== void 0 && f.has(S)) {
        if (y.length < O.length) {
          var B = O[0], j;
          v = B.prev;
          var bt = y[0], zt = y[y.length - 1];
          for (j = 0; j < y.length; j += 1)
            wa(y[j], B, n);
          for (j = 0; j < O.length; j += 1)
            f.delete(O[j]);
          jr(e, bt.prev, zt.next), jr(e, v, bt), jr(e, zt, B), d = B, v = zt, z -= 1, y = [], O = [];
        } else
          f.delete(S), wa(S, d, n), jr(e, S.prev, S.next), jr(e, S, v === null ? e.effect.first : v.next), jr(e, v, S), v = S;
        continue;
      }
      for (y = [], O = []; d !== null && d !== S; )
        (f ??= /* @__PURE__ */ new Set()).add(d), O.push(d), d = ma(d.next);
      if (d === null)
        continue;
    }
    (S.f & 33554432) === 0 && y.push(S), v = S, d = ma(S.next);
  }
  if (e.outrogroups !== null) {
    for (const qe of e.outrogroups)
      qe.pending.size === 0 && (os(e, pi(qe.done)), e.outrogroups?.delete(qe));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (d !== null || f !== void 0) {
    var Ie = [];
    if (f !== void 0)
      for (S of f)
        (S.f & 8192) === 0 && Ie.push(S);
    for (; d !== null; )
      (d.f & 8192) === 0 && d !== e.fallback && Ie.push(d), d = ma(d.next);
    var be = Ie.length;
    if (be > 0) {
      var Re = (a & vo) !== 0 && o === 0 ? n : null;
      if (s) {
        for (z = 0; z < be; z += 1) {
          var st = Ie[z].nodes?.a;
          st?.measure(), st?.capture_size();
        }
        for (z = 0; z < be; z += 1) Ie[z].nodes?.a?.set_position();
        for (z = 0; z < be; z += 1) Ie[z].nodes?.a?.set_transform();
      }
      _d(e, Ie, Re);
    }
  }
  s && ra(() => {
    if (b !== void 0)
      for (S of b)
        S.nodes?.a?.apply();
  });
}
function gd(e, t, n, a, i, s, o, l) {
  var d = (o & Rl) !== 0 ? (o & Sl) === 0 ? /* @__PURE__ */ So(n, !1, !1) : si(n) : null, f = (o & Cl) !== 0 ? si(i) : null;
  return {
    v: d,
    i: f,
    e: Fn(() => (s(t, d ?? n, f ?? i, l), () => {
      e.delete(a);
    }))
  };
}
function wa(e, t, n) {
  if (e.nodes)
    for (var a = e.nodes.start, i = e.nodes.end, s = t && (t.f & 33554432) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : n; a !== null; ) {
      var o = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ an(a)
      );
      if ($n(s, a), a === i)
        return;
      a = o;
    }
}
function jr(e, t, n) {
  t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
function ba(e, t, n) {
  hs(() => {
    var a = Pa(() => t(e, n?.()) || {});
    if (n && a?.update) {
      var i = !1, s = (
        /** @type {any} */
        {}
      );
      Ba(() => {
        var o = n();
        Iu(o), i && To(s, o) && (s = o, a.update(o));
      }), i = !0;
    }
    if (a?.destroy)
      return () => (
        /** @type {Function} */
        a.destroy()
      );
  });
}
function Fr(e, t, n, a, i, s) {
  var o = (
    /** @type {any} */
    e[qi]
  );
  if (xe || o !== n || o === void 0 || // for edge case of `class={undefined}`
  // custom renderers only deal in attributes, so rather than toggling individual classes
  // (which would mean editing the `class` attribute), always set the whole thing
  vs) {
    var l = cd(n, a, s);
    (!xe || l !== ki(e, "class")) && (l == null ? Ti(e, "class") : e.className = l), e[qi] = n;
  } else if (s && i !== s)
    for (var d in s) {
      var f = !!s[d];
      (i == null || f !== !!i[d]) && qu(
        /** @type {HTMLElement} */
        e,
        d,
        f
      );
    }
  return s;
}
function Mi(e, t = {}, n, a) {
  for (var i in n) {
    var s = n[i];
    t[i] !== s && (n[i] == null ? Hu(
      /** @type {HTMLElement} */
      e,
      i
    ) : ju(
      /** @type {HTMLElement} */
      e,
      i,
      s,
      a
    ));
  }
}
function Js(e, t, n, a) {
  var i = (
    /** @type {any} */
    e[Ki]
  );
  if (xe || i !== t || vs) {
    var s = vd(t, a);
    (!xe || s !== ki(e, "style")) && (s == null ? Ti(e, "style") : Gu(
      /** @type {HTMLElement} */
      e,
      s
    )), e[Ki] = t;
  } else a && (Array.isArray(a) ? (Mi(e, n?.[0], a[0]), Mi(e, n?.[1], a[1], "important")) : Mi(e, n, a));
  return a;
}
function md(e, t) {
  t ? ns(e, "selected") || al(e, "selected", "") : Ti(e, "selected");
}
function bd(e, t) {
  var n = e.__defaultValue, a = e.multiple, i = a ? n ?? [] : null;
  if (!(a && !za(i))) {
    e.selectedIndex;
    for (var s of e.options) {
      var o = ta(s);
      md(
        s,
        a ? (
          /** @type {any[]} */
          i.includes(o)
        ) : Rs(o, n)
      );
    }
  }
}
function vl(e, t, n = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!za(t))
      return Fl();
    for (var a of e.options)
      a.selected = t.includes(ta(a));
    return;
  }
  for (a of e.options) {
    var i = ta(a);
    if (Rs(i, t)) {
      a.selected = !0;
      return;
    }
  }
  (!n || t !== void 0) && (e.selectedIndex = -1);
}
function An(e) {
  var t = new MutationObserver((n) => {
    n.every(Ed) || ("__defaultValue" in e && bd(e), "__value" in e && vl(e, e.__value));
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
  }), ps(() => {
    t.disconnect();
  });
}
function Sn(e, t, n = t) {
  var a = /* @__PURE__ */ new WeakSet(), i = !0;
  Es(e, "change", (s) => {
    var o = s ? "[selected]" : ":checked", l;
    if (e.multiple)
      l = [].map.call(e.querySelectorAll(o), ta);
    else {
      var d = e.querySelector(o) ?? // will fall back to first non-disabled option if no option is selected
      e.querySelector("option:not([disabled])");
      l = d && ta(d);
    }
    n(l), e.__value = l, et !== null && a.add(et);
  }), hs(() => {
    var s = t();
    if (!(e === document.activeElement && a.has(
      /** @type {Batch} */
      rr
    ))) {
      if (vl(e, s, i), i && s === void 0) {
        var o = e.querySelector(":checked");
        o !== null && (s = ta(o), n(s));
      }
      e.__value = s, i = !1;
    }
  });
}
function ta(e) {
  return "__value" in e ? e.__value : e.value;
}
function Ed(e) {
  if (
    /** @type {Element} */
    e.target.closest("selectedcontent") !== null
  )
    return !0;
  if (e.type === "childList") {
    var t = [...e.addedNodes, ...e.removedNodes];
    return t.length > 0 && t.every((n) => n.nodeName === "SELECTEDCONTENT");
  }
  return !1;
}
const xd = /* @__PURE__ */ Symbol("is custom element"), wd = /* @__PURE__ */ Symbol("is html"), yd = Tl ? "link" : "LINK";
function wr(e) {
  if (xe) {
    var t = !1, n = () => {
      if (!t) {
        if (t = !0, ns(e, "value")) {
          var a = e.value;
          Z(e, "value", null), e.value = a;
        }
        if (ns(e, "checked")) {
          var i = e.checked;
          Z(e, "checked", null), e.checked = i;
        }
      }
    };
    e[ya] = n, ra(n), zo();
  }
}
function Z(e, t, n, a) {
  var i = kd(e);
  if (!(xe && (i[t] = ki(e, t), t === "src" || t === "srcset" || t === "href" && Cs(e) === yd))) {
    var s = i[t];
    s !== (i[t] = n) && (n == null ? Ti(e, t) : typeof n != "string" && Td(e).has(t) ? e[t] = n : xe && (typeof n == "number" || typeof n == "boolean") && s === String(n) || al(e, t, n));
  }
}
function kd(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[co] ??= {
      [xd]: Cs(e).includes("-"),
      [wd]: e.namespaceURI === Nl
    }
  );
}
var Xs = /* @__PURE__ */ new Map();
function Td(e) {
  var t = ki(e, "is"), n = t || Cs(e), a = Xs.get(n);
  if (a) return a;
  a = /* @__PURE__ */ new Set(), (!customElements || !(t || n.includes("-")) || customElements.get(t || n.toLowerCase())) && Xs.set(n, a);
  for (var i, s = e, o = Element.prototype; o !== s; ) {
    i = mo(s);
    for (var l in i)
      i[l].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      l !== "innerHTML" && l !== "textContent" && l !== "innerText" && a.add(l);
    s = hi(s);
  }
  return a;
}
function Ur(e, t, n = t) {
  var a = /* @__PURE__ */ new WeakSet();
  Es(e, "input", async (i) => {
    var s = i ? e.defaultValue : e.value;
    if (s = Li(e) ? Bi(s) : s, n(s), et !== null && a.add(et), await Fu(), s !== (s = t())) {
      var o = e.selectionStart, l = e.selectionEnd, d = e.value.length;
      if (e.value = s ?? "", l !== null) {
        var f = e.value.length;
        o === l && l === d && f > d ? (e.selectionStart = f, e.selectionEnd = f) : (e.selectionStart = o, e.selectionEnd = Math.min(l, f));
      }
    }
  }), // If we are hydrating and the value has since changed,
  // then use the updated value from the input instead.
  (xe && e.defaultValue !== e.value || // If defaultValue is set, then value == defaultValue
  // TODO Svelte 6: remove input.value check and set to empty string?
  Pa(t) == null && e.value) && (n(Li(e) ? Bi(e.value) : e.value), et !== null && a.add(et)), Ba(() => {
    var i = t();
    e === document.activeElement && a.has(
      /** @type {Batch} */
      rr
    ) || Li(e) && i === Bi(e.value) || e.type === "date" && !i && !e.value || i !== e.value && (e.value = i ?? "");
  });
}
const zi = /* @__PURE__ */ new Set();
function Qs(e, t, n, a, i = a) {
  var s = n.getAttribute("type") === "checkbox", o = e;
  let l = !1;
  if (t !== null)
    for (var d of t)
      o = o[d] ??= [];
  o.push(n), Es(
    n,
    "change",
    () => {
      var f = n.__value;
      s && (f = eo(o, f, n.checked)), i(f);
    },
    // TODO better default value handling
    () => i(s ? [] : null)
  ), Ba(() => {
    var f = a();
    if (xe && n.defaultChecked !== n.checked) {
      l = !0;
      return;
    }
    s ? (f = f || [], n.checked = f.includes(n.__value)) : n.checked = Rs(n.__value, f);
  }), ps(() => {
    var f = o.indexOf(n);
    f !== -1 && o.splice(f, 1);
  }), zi.has(o) || (zi.add(o), ra(() => {
    o.sort((f, v) => f.compareDocumentPosition(v) === 4 ? -1 : 1), zi.delete(o);
  })), ra(() => {
    if (l) {
      var f;
      if (s)
        f = eo(o, f, n.checked);
      else {
        var v = o.find((b) => b.checked);
        f = v?.__value;
      }
      i(f);
    }
  });
}
function eo(e, t, n) {
  for (var a = /* @__PURE__ */ new Set(), i = 0; i < e.length; i += 1)
    e[i].checked && a.add(e[i].__value);
  return n || a.delete(t), Array.from(a);
}
function Li(e) {
  var t = e.type;
  return t === "number" || t === "range";
}
function Bi(e) {
  return e === "" ? null : +e;
}
function Pi(e, t) {
  return e === t || e?.[Nn] === t;
}
function _l(e = _s(), t, n, a) {
  var i = (
    /** @type {ComponentContext} */
    lr.r
  ), s = (
    /** @type {Effect} */
    Ue
  );
  return hs(() => {
    var o, l;
    return Ba(() => {
      o = l, l = [], Pa(() => {
        Pi(n(...l), e) || (t(e, ...l), o && Pi(n(...o), e) && t(null, ...o));
      });
    }), () => {
      let d = s;
      for (; d !== i && d.parent !== null && d.parent.f & 33554432; )
        d = d.parent;
      const f = () => {
        l && Pi(n(...l), e) && t(null, ...l);
      }, v = d.teardown;
      d.teardown = () => {
        f(), v?.();
      };
    };
  }), e;
}
function Wt(e, t, n, a) {
  var i = (
    /** @type {V} */
    a
  ), s = !0, o = () => (s && (s = !1, i = /** @type {V} */
  a), i), l;
  l = /** @type {V} */
  e[t], l === void 0 && a !== void 0 && (l = o());
  var d;
  d = () => {
    var b = (
      /** @type {V} */
      e[t]
    );
    return b === void 0 ? o() : (s = !0, b);
  };
  var f = /* @__PURE__ */ Ei(d), v = (
    /** @type {Effect} */
    Ue
  );
  return (
    /** @type {() => V} */
    (function(b, y) {
      if (arguments.length > 0) {
        const O = y ? r(f) : b;
        return _(f, O), i !== void 0 && (i = O), b;
      }
      return (v.f & 16384) !== 0 ? f.v : r(f);
    })
  );
}
function Rd(e) {
  return new Cd(e);
}
class Cd {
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
    var n = /* @__PURE__ */ new Map(), a = (o, l) => {
      var d = /* @__PURE__ */ So(l, !1, !1);
      return n.set(o, d), d;
    };
    const i = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(o, l) {
          return r(n.get(l) ?? a(l, Reflect.get(o, l)));
        },
        has(o, l) {
          return l === kl ? !0 : (r(n.get(l) ?? a(l, Reflect.get(o, l))), Reflect.has(o, l));
        },
        set(o, l, d) {
          return _(n.get(l) ?? a(l, d), d), Reflect.set(o, l, d);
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
    this.#r = t.hydrate ? od(t.component, s) : dl(t.component, s), (!t?.props?.$$host || t.sync === !1) && Mt(), this.#e = i.$$events;
    for (const o of Object.keys(this.#r))
      o === "$set" || o === "$destroy" || o === "$on" || Aa(this, o, {
        get() {
          return this.#r[o];
        },
        /** @param {any} value */
        set(l) {
          this.#r[o] = l;
        },
        enumerable: !0
      });
    this.#r.$set = /** @param {Record<string, any>} next */
    (o) => {
      Object.assign(i, o);
    }, this.#r.$destroy = () => {
      ud(this.#r);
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
  $on(t, n) {
    this.#e[t] = this.#e[t] || [];
    const a = (...i) => n.call(this, ...i);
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
let pl;
typeof HTMLElement == "function" && (pl = class extends HTMLElement {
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
  constructor(e, t, n) {
    super(), this.$$ctor = e, this.$$s = t, n && (this.$$shadowRoot = this.attachShadow(n));
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  addEventListener(e, t, n) {
    if (this.$$l[e] = this.$$l[e] || [], this.$$l[e].push(t), this.$$c) {
      const a = this.$$c.$on(e, t);
      this.$$l_u.set(t, a);
    }
    super.addEventListener(e, t, n);
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  removeEventListener(e, t, n) {
    if (super.removeEventListener(e, t, n), this.$$c) {
      const a = this.$$l_u.get(t);
      a && (a(), this.$$l_u.delete(t));
    }
  }
  async connectedCallback() {
    if (this.$$cn = !0, !this.$$c) {
      let t = function(i) {
        return (s) => {
          const o = nl("slot");
          i !== "default" && (o.name = i), c(s, o);
        };
      };
      var e = t;
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, a = Ad(this);
      for (const i of this.$$s)
        i in a && (i === "default" && !this.$$d.children ? (this.$$d.children = t(i), n.default = !0) : n[i] = t(i));
      for (const i of this.attributes) {
        const s = this.$$g_p(i.name);
        s in this.$$d || (this.$$d[s] = ei(s, i.value, this.$$p_d, "toProp"));
      }
      for (const i in this.$$p_d)
        !(i in this.$$d) && this[i] !== void 0 && (this.$$d[i] = this[i], delete this[i]);
      this.$$c = Rd({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = bu(() => {
        Ba(() => {
          this.$$r = !0;
          for (const i of ni(this.$$c)) {
            if (!this.$$p_d[i]?.reflect) continue;
            this.$$d[i] = this.$$c[i];
            const s = ei(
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
          const o = this.$$c.$on(i, s);
          this.$$l_u.set(s, o);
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
  attributeChangedCallback(e, t, n) {
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = ei(e, n, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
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
    return ni(this.$$p_d).find(
      (t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e
    ) || e;
  }
});
function ei(e, t, n, a) {
  const i = n[e]?.type;
  if (t = i === "Boolean" && typeof t != "boolean" ? t != null : t, !a || !n[e])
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
function Ad(e) {
  const t = {};
  return e.childNodes.forEach((n) => {
    t[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), t;
}
function Ds(e, t, n, a, i, s) {
  let o = class extends pl {
    constructor() {
      super(e, n, i), this.$$p_d = t;
    }
    static get observedAttributes() {
      return ni(t).map(
        (l) => (t[l].attribute || l).toLowerCase()
      );
    }
  };
  return ni(t).forEach((l) => {
    Aa(o.prototype, l, {
      get() {
        return this.$$c && l in this.$$c ? this.$$c[l] : this.$$d[l];
      },
      set(d) {
        d = ei(l, d, t), this.$$d[l] = d;
        var f = this.$$c;
        if (f) {
          var v = Rn(f, l)?.get;
          v ? f[l] = d : f.$set({ [l]: d });
        }
      }
    });
  }), a.forEach((l) => {
    Aa(o.prototype, l, {
      get() {
        return this.$$c?.[l];
      }
    });
  }), s && (o = s(o)), e.element = /** @type {any} */
  o, o;
}
class _n extends Error {
  status;
  retryAfterMs;
  constructor(t, n, a) {
    super(n), this.status = t, this.retryAfterMs = a;
  }
}
const Sd = "nexos-unauthorized";
function Nd(e, t = Date.now()) {
  if (!e) return;
  const n = e.trim();
  if (/^\d+$/.test(n)) return Number(n) * 1e3;
  const a = Date.parse(n);
  return Number.isNaN(a) ? void 0 : Math.max(0, a - t);
}
function Dd(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) + (/[.!?]$/.test(e) ? "" : ".") : "";
}
const Fd = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;
async function Jr(e, t, n) {
  if (!Fd.test(e) || !t.startsWith("/"))
    throw new _n(0, "Die Adresse der Schnittstelle ist ungültig.");
  let a;
  try {
    a = await fetch(e + t, { method: "GET", credentials: "same-origin", signal: n });
  } catch (s) {
    throw n?.aborted ? s : new _n(0, "Keine Verbindung zum Server.");
  }
  let i = null;
  try {
    i = await a.json();
  } catch {
  }
  if (!a.ok) {
    const s = a.status === 401 ? "Die Sitzung ist abgelaufen. Bitte neu anmelden." : a.status === 429 ? "Zu viele Anfragen. Die Werte werden gleich erneut geladen." : typeof i?.error == "string" && i.error ? i.error : `Fehler ${a.status}`, o = a.status === 429 ? Nd(a.headers.get("Retry-After")) : void 0;
    throw new _n(a.status, Dd(s), o);
  }
  return i;
}
const hl = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
function Xr(e) {
  if (e == null || !Number.isFinite(e) || e < 0) return "–";
  const t = ["B", "KiB", "MiB", "GiB", "TiB"];
  let n = e, a = 0;
  for (; n >= 1024 && a < t.length - 1; )
    n /= 1024, a++;
  return `${a === 0 ? String(Math.round(n)) : hl.format(n)} ${t[a]}`;
}
function ti(e) {
  return e == null || !Number.isFinite(e) ? "–" : `${hl.format(e)} %`;
}
function ri(e) {
  if (!e) return "–";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
}
function gl(e) {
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
function ml(e) {
  return e.publicPort ? `${e.ip ? e.ip + ":" : ""}${e.publicPort} → ${e.privatePort}/${e.type}` : `${e.privatePort}/${e.type}`;
}
const Od = "***";
function Id(e) {
  const t = e.indexOf("="), n = t < 0 ? e : e.slice(0, t), a = t < 0 ? "" : e.slice(t + 1);
  return { name: n, value: a, secret: a === Od };
}
function to(e) {
  return e == null || !Number.isFinite(e) ? 0 : Math.max(0, Math.min(100, e));
}
function $d(e) {
  const t = e.split("@")[0].split("/").pop()?.split(":")[0] || "";
  return ["nginx", "httpd", "caddy", "traefik"].includes(t) ? "web" : ["redis", "postgres", "mysql", "mariadb", "mongo"].includes(t) ? "database" : ["jellyfin", "plex", "emby"].includes(t) ? "media" : "box";
}
function Md(e, t, n) {
  const a = (e ?? []).filter((d) => d.type === "tcp" && d.publicPort && Number.isInteger(d.publicPort) && d.publicPort > 0 && d.publicPort <= 65535), i = /^(https?):([1-9][0-9]{0,4})$/.exec(t || "");
  if (t && !i) return;
  const s = i ? a.find((d) => d.publicPort === Number(i[2])) : [443, 80, 8443, 8080, 3e3, 8096].map((d) => a.find((f) => f.privatePort === d)).find(Boolean);
  if (!s) return;
  const o = i?.[1] ?? ([443, 8443].includes(s.privatePort) ? "https" : "http"), l = s.ip === "127.0.0.1" || s.ip === "::1";
  if (!(!l && !["0.0.0.0", "::", n].includes(s.ip || "")))
    return { local: l, url: o + "://" + (l ? "127.0.0.1" : n) + ":" + s.publicPort + "/" };
}
var Vi = /* @__PURE__ */ h("<option> </option>"), zd = /* @__PURE__ */ h('<fieldset><legend> </legend> <div class="controls"><select><option>Läuft</option><option>Healthcheck bestanden</option></select> <button class="plain">Entfernen</button></div></fieldset>'), Ld = /* @__PURE__ */ h('<!> <label>Mindestlaufzeit je Dienst (Sekunden)<input type="number" min="0" max="15"/></label>', 1), Bd = /* @__PURE__ */ h('<label>Start nach<select><option>Dienst wählen</option><!></select></label> <button class="plain">Hinzufügen</button>', 1), Pd = /* @__PURE__ */ h('<p class="muted small">Serverweit für NexOS-Starts. Docker-Autostart folgt eigenen Regeln.</p> <label>Container<select></select></label> <!> <!>', 1), Vd = /* @__PURE__ */ h("<p> </p>"), Yd = /* @__PURE__ */ h("<h3>Stoppen</h3><p> </p>", 1), Ud = /* @__PURE__ */ h("<h3>Starten</h3><p> </p>", 1), jd = /* @__PURE__ */ h("<!> <!>", 1), Hd = /* @__PURE__ */ h('<p class="muted"> </p>'), Gd = /* @__PURE__ */ h("<p>Maximal 100 Container pro Auftrag.</p>"), qd = /* @__PURE__ */ h("<label>Aktion<select></select></label> <!> <!> <!>", 1), Kd = /* @__PURE__ */ h('<p role="alert" class="alert"> </p>'), Wd = /* @__PURE__ */ h('<dialog class="group-dialog" aria-labelledby="group-title"><h2 id="group-title"> </h2> <!> <!> <div class="controls"><button class="btn">Abbrechen</button> <button class="btn primary"> </button></div></dialog>');
function bl(e, t) {
  mi(t, !0);
  let n = Wt(t, "items"), a = Wt(t, "edit"), i = Wt(t, "call"), s = Wt(t, "check"), o = Wt(t, "close"), l, d = /* @__PURE__ */ $(void 0), f = /* @__PURE__ */ $(!1), v = /* @__PURE__ */ $(""), b = /* @__PURE__ */ $(""), y = /* @__PURE__ */ $("");
  const O = {
    start: "Starten",
    stop: "Stoppen",
    restart: "Neu starten",
    check: "Updates prüfen"
  };
  let I = /* @__PURE__ */ $("restart");
  const Q = /* @__PURE__ */ ge(() => n().map((K) => K.name)), S = /* @__PURE__ */ ge(() => [
    .../* @__PURE__ */ new Set([...Object.keys(r(d)?.entries ?? {}), ...r(Q)])
  ]);
  function z(K) {
    return r(d) && Object.hasOwn(r(d).entries, K) ? r(d).entries[K] : void 0;
  }
  const L = /* @__PURE__ */ ge(() => z(r(b))), B = /* @__PURE__ */ ge(() => r(Q).filter((K) => K !== r(b) && !Object.hasOwn(r(L)?.after ?? {}, K))), j = /* @__PURE__ */ ge(() => n().filter((K) => r(I) === "check" || (r(I) === "start" ? ["created", "exited"].includes(K.state) : K.state === "running"))), bt = /* @__PURE__ */ ge(() => {
    const K = /* @__PURE__ */ new Set(), yt = [];
    function kt(rt) {
      K.has(rt) || (K.add(rt), Object.keys(z(rt)?.after ?? {}).sort().forEach(kt), r(j).some((zr) => zr.name === rt) && yt.push(rt));
    }
    return r(j).forEach((rt) => kt(rt.name)), yt;
  });
  function zt() {
    if (!r(d) || !r(y)) return;
    const K = { ...r(L)?.after, [r(y)]: !1 };
    r(d).entries[r(b)] = { after: K, delay: r(L)?.delay ?? 0 }, _(y, "");
  }
  function Ie(K) {
    !r(d) || !r(L) || (delete r(L).after[K], Object.keys(r(L).after).length || delete r(d).entries[r(b)]);
  }
  fd(async () => {
    l.showModal();
    try {
      _(d, await i()("GET"), !0), _(b, r(S)[0] ?? "", !0), r(j).length || _(I, "start");
    } catch (K) {
      _(v, K.message, !0);
    }
  });
  async function be() {
    if (!(!r(d) || r(f))) {
      _(f, !0), _(v, "");
      try {
        if (a())
          await i()("PUT", r(d)), o()("Startregeln gespeichert.");
        else if (r(I) === "check")
          await s()(r(j).map((K) => K.idFull)), o()();
        else {
          const K = r(j).map((kt) => ({
            name: kt.name,
            id: kt.idFull,
            state: kt.state,
            action: r(I),
            confirm: kt.name
          })), yt = await i()("POST", {
            revision: r(d).revision,
            action: r(I),
            members: K
          });
          o()("Auftrag #" + yt.id + " · " + O[r(I)], yt.id);
        }
      } catch (K) {
        _(v, K.message, !0);
      } finally {
        _(f, !1);
      }
    }
  }
  var Re = {
    get items() {
      return n();
    },
    set items(K) {
      n(K), Mt();
    },
    get edit() {
      return a();
    },
    set edit(K) {
      a(K), Mt();
    },
    get call() {
      return i();
    },
    set call(K) {
      i(K), Mt();
    },
    get check() {
      return s();
    },
    set check(K) {
      s(K), Mt();
    },
    get close() {
      return o();
    },
    set close(K) {
      o(K), Mt();
    }
  }, st = Wd(), qe = w(st), ur = T(qe, !0), _t = u(qe, 2);
  {
    var Xt = (K) => {
      var yt = Vn(), kt = de(yt);
      {
        var rt = (Ot) => {
          var Lt = Pd(), U = u(de(Lt), 2), J = u(w(U));
          Je(J, 21, () => r(S), wt, (Et, se) => {
            var Me = Vi(), pt = T(Me), nt = {};
            R(
              (Vt, Xe) => {
                E(pt, `${r(se) ?? ""}${Vt ?? ""}${Xe ?? ""}`), nt !== (nt = r(se)) && (Me.value = (Me.__value = nt) ?? "");
              },
              [
                () => r(Q).includes(r(se)) ? "" : " (fehlt)",
                () => z(r(se)) ? " · geregelt" : ""
              ]
            ), c(Et, Me);
          }), g(J), An(J), g(U);
          var Pe = u(U, 2);
          {
            var $e = (Et) => {
              var se = Ld(), Me = de(se);
              Je(Me, 17, () => Object.keys(r(L).after), wt, (Vt, Xe) => {
                var xt = zd(), It = w(xt), Yt = T(It, !0), br = u(It, 2), Bt = w(br), Ut = w(Bt);
                Ut.value = Ut.__value = !1;
                var at = u(Ut);
                at.value = at.__value = !0, g(Bt), An(Bt);
                var Br = u(Bt, 2);
                g(br), g(xt), R(() => {
                  E(Yt, r(Xe)), Z(Bt, "aria-label", "Bedingung " + r(Xe));
                }), Sn(Bt, () => r(L).after[r(Xe)], (cr) => r(L).after[r(Xe)] = cr), P("click", Br, () => Ie(r(Xe))), c(Vt, xt);
              });
              var pt = u(Me, 2), nt = u(w(pt));
              wr(nt), g(pt), Ur(nt, () => r(L).delay, (Vt) => r(L).delay = Vt), c(Et, se);
            };
            C(Pe, (Et) => {
              r(L) && Et($e);
            });
          }
          var ot = u(Pe, 2);
          {
            var Lr = (Et) => {
              var se = Bd(), Me = de(se), pt = u(w(Me)), nt = w(pt);
              nt.value = nt.__value = "";
              var Vt = u(nt);
              Je(Vt, 17, () => r(B), wt, (xt, It) => {
                var Yt = Vi(), br = T(Yt, !0), Bt = {};
                R(() => {
                  E(br, r(It)), Bt !== (Bt = r(It)) && (Yt.value = (Yt.__value = Bt) ?? "");
                }), c(xt, Yt);
              }), g(pt), An(pt), g(Me);
              var Xe = u(Me, 2);
              R(() => Xe.disabled = !r(y)), Sn(pt, () => r(y), (xt) => _(y, xt)), P("click", Xe, zt), c(Et, se);
            }, ln = /* @__PURE__ */ ge(() => r(Q).includes(r(b)));
            C(ot, (Et) => {
              r(ln) && Et(Lr);
            });
          }
          P("change", J, () => _(y, "")), Sn(J, () => r(b), (Et) => _(b, Et)), c(Ot, Lt);
        }, zr = (Ot) => {
          var Lt = qd(), U = de(Lt), J = u(w(U));
          Je(J, 21, () => Object.entries(O), wt, (se, Me) => {
            var pt = /* @__PURE__ */ ge(() => Ll(r(Me), 2));
            let nt = () => r(pt)[0], Vt = () => r(pt)[1];
            var Xe = Vi(), xt = T(Xe, !0), It = {};
            R(() => {
              E(xt, Vt()), It !== (It = nt()) && (Xe.value = (Xe.__value = It) ?? "");
            }), c(se, Xe);
          }), g(J), An(J), g(U);
          var Pe = u(U, 2);
          {
            var $e = (se) => {
              var Me = Vn(), pt = de(Me);
              {
                var nt = (Xe) => {
                  var xt = Vd(), It = T(xt, !0);
                  R((Yt) => E(It, Yt), [() => r(j).map((Yt) => Yt.name).join(", ")]), c(Xe, xt);
                }, Vt = (Xe) => {
                  var xt = jd(), It = de(xt);
                  {
                    var Yt = (Ut) => {
                      var at = Yd(), Br = u(de(at)), cr = T(Br, !0);
                      R((vr) => E(cr, vr), [() => [...r(bt)].reverse().join(" → ")]), c(Ut, at);
                    };
                    C(It, (Ut) => {
                      r(I) !== "start" && Ut(Yt);
                    });
                  }
                  var br = u(It, 2);
                  {
                    var Bt = (Ut) => {
                      var at = Ud(), Br = u(de(at)), cr = T(Br, !0);
                      R((vr) => E(cr, vr), [() => r(bt).join(" → ")]), c(Ut, at);
                    };
                    C(br, (Ut) => {
                      r(I) !== "stop" && Ut(Bt);
                    });
                  }
                  c(Xe, xt);
                };
                C(pt, (Xe) => {
                  r(I) === "check" ? Xe(nt) : Xe(Vt, -1);
                });
              }
              c(se, Me);
            };
            C(Pe, (se) => {
              r(j).length && se($e);
            });
          }
          var ot = u(Pe, 2);
          {
            var Lr = (se) => {
              var Me = Hd(), pt = T(Me);
              R((nt) => E(pt, `Übersprungen · ${nt ?? ""}`), [
                () => n().filter((nt) => !r(j).includes(nt)).map((nt) => nt.name).join(", ")
              ]), c(se, Me);
            };
            C(ot, (se) => {
              r(j).length < n().length && se(Lr);
            });
          }
          var ln = u(ot, 2);
          {
            var Et = (se) => {
              var Me = Gd();
              c(se, Me);
            };
            C(ln, (se) => {
              r(j).length > 100 && se(Et);
            });
          }
          Sn(J, () => r(I), (se) => _(I, se)), c(Ot, Lt);
        };
        C(kt, (Ot) => {
          a() ? Ot(rt) : Ot(zr, -1);
        });
      }
      c(K, yt);
    };
    C(_t, (K) => {
      r(d) && K(Xt);
    });
  }
  var dr = u(_t, 2);
  {
    var nr = (K) => {
      var yt = Kd(), kt = T(yt, !0);
      R(() => E(kt, r(v))), c(K, yt);
    };
    C(dr, (K) => {
      r(v) && K(nr);
    });
  }
  var fr = u(dr, 2), Rr = w(fr), mr = u(Rr, 2), gn = T(mr, !0);
  return g(fr), g(st), _l(st, (K) => l = K, () => l), R(
    (K) => {
      E(ur, a() ? "Startregeln" : n().length + " Container"), Rr.disabled = r(f), mr.disabled = K, E(gn, a() ? "Speichern" : O[r(I)] + " (" + r(j).length + ")");
    },
    [
      () => !r(d) || r(f) || (a() ? !!r(y) || !!r(L) && (!Number.isInteger(r(L).delay) || r(L).delay < 0 || r(L).delay > 15) : !r(j).length || r(j).length > 100)
    ]
  ), wn("cancel", st, (K) => {
    r(f) ? K.preventDefault() : o()();
  }), P("click", Rr, () => o()()), P("click", mr, be), c(e, st), bi(Re);
}
Ns(["change", "click"]);
Ds(bl, { items: {}, edit: {}, call: {}, check: {}, close: {} }, [], [], { mode: "open" });
const Zd = () => ({
  setTimeout: (e, t) => globalThis.setTimeout(e, t),
  clearTimeout: (e) => globalThis.clearTimeout(e),
  isHidden: () => document.hidden,
  onVisibility: (e) => (document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e))
});
function Jd(e) {
  const t = e?.status;
  return typeof t == "number" ? t : 0;
}
function Xd(e) {
  const t = e?.retryAfterMs;
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? t : void 0;
}
function Qd(e) {
  const t = e.deps;
  let n = !1, a = !1, i, s = null;
  const o = () => {
    i !== void 0 && t.clearTimeout(i), i = void 0;
  }, l = (y) => {
    o(), !(n || t.isHidden()) && (i = t.setTimeout(() => {
      i = void 0, f();
    }, y));
  }, d = (y) => {
    n = !0, o(), b(), e.onstop(y);
  }, f = async () => {
    if (n || a || t.isHidden()) return;
    a = !0, s = new AbortController();
    const y = s, O = t.setTimeout(() => y.abort(), e.timeoutMs);
    let I = e.intervalMs;
    try {
      await e.request(y.signal);
    } catch (Q) {
      if (n) return;
      const S = Jd(Q);
      if (S === 401 || S === 403) {
        e.onerror(Q), d(S);
        return;
      }
      S === 429 && (I = Xd(Q) ?? e.intervalMs), e.onerror(Q);
    } finally {
      t.clearTimeout(O), a = !1, s === y && (s = null);
    }
    l(I);
  }, v = () => {
    n || (t.isHidden() ? o() : !a && i === void 0 && f());
  }, b = t.onVisibility(v);
  return f(), () => {
    n = !0, o(), s?.abort(), b();
  };
}
var Yi = /* @__PURE__ */ h('<p class="muted" role="status">Lädt …</p>'), ro = /* @__PURE__ */ h('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), ef = /* @__PURE__ */ h('<span class="badge warn">Ja, voller Zugriff auf den Server</span>'), tf = /* @__PURE__ */ h('<div class="meters"><div><div class="row"><span>Prozessor</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div> <div><div class="row"><span>Arbeitsspeicher</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div></div> <dl class="kv"><dt>Netzwerk empfangen</dt><dd> </dd> <dt>Netzwerk gesendet</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl> <p class="muted small">Wird alle 5 Sekunden aktualisiert.</p>', 1), rf = /* @__PURE__ */ h('<p class="alert" role="alert"> </p>'), nf = /* @__PURE__ */ h('<section class="panel"><h3>Auslastung</h3> <!></section>'), af = /* @__PURE__ */ h('<p class="muted">Keine Ports veröffentlicht.</p>'), sf = /* @__PURE__ */ h('<li class="mono"> </li>'), no = /* @__PURE__ */ h('<ul class="list"></ul>'), of = /* @__PURE__ */ h('<p class="muted">Mit keinem Netzwerk verbunden.</p>'), lf = /* @__PURE__ */ h('<span class="mono muted"> </span>'), uf = /* @__PURE__ */ h("<li> <!></li>"), df = /* @__PURE__ */ h('<p class="muted">Keine Einhängungen.</p>'), ff = /* @__PURE__ */ h('<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td></tr>'), cf = /* @__PURE__ */ h('<div class="table-wrap"><table><thead><tr><th>Art</th><th>Quelle</th><th>Ziel im Container</th><th>Zugriff</th></tr></thead><tbody></tbody></table></div>'), vf = /* @__PURE__ */ h('<p class="muted">Keine Umgebungsvariablen gesetzt.</p>'), _f = /* @__PURE__ */ h('<span class="badge muted">verborgen</span>'), pf = /* @__PURE__ */ h('<dt class="mono"> </dt> <dd class="mono"> <!></dd>', 1), hf = /* @__PURE__ */ h('<dl class="kv"></dl> <p class="muted small">Werte, die der Server als geheim erkennt, werden durch *** ersetzt.</p>', 1), gf = /* @__PURE__ */ h('<section class="panel"><h2 class="detail-title"> <span> </span></h2> <dl class="kv"><dt>Image</dt><dd> </dd> <dt>Kennung</dt><dd class="mono"> </dd> <dt>Erstellt</dt><dd> </dd> <dt>Neustart-Richtlinie</dt><dd> </dd> <dt>Netzwerkmodus</dt><dd> </dd> <dt>Privilegiert</dt><dd><!></dd></dl></section> <!> <section class="panel"><h3>Ports</h3> <!></section> <section class="panel"><h3>Netzwerke</h3> <!></section> <section class="panel"><h3>Einhängungen</h3> <!></section> <section class="panel"><h3>Grenzen</h3> <dl class="kv"><dt>Arbeitsspeicher</dt><dd> </dd> <dt>Prozessorkerne</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl></section> <section class="panel"><h3>Umgebungsvariablen</h3> <!></section>', 1), mf = /* @__PURE__ */ h('<p class="muted small">Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>'), bf = /* @__PURE__ */ h('<p class="muted">Das Protokoll ist leer.</p>'), Ef = /* @__PURE__ */ h('<pre class="log" tabindex="0" aria-label="Protokoll des Containers"> </pre>'), xf = /* @__PURE__ */ h("<!> <!>", 1), wf = /* @__PURE__ */ h('<div class="bar start"><button class="btn" type="button">← Zurück zur Liste</button> <button class="btn" type="button">Aktualisieren</button></div> <!> <!> <section class="panel"><div class="row"><h3>Protokoll</h3> <label class="tail">Letzte Zeilen <select><option>100</option><option>200</option><option>500</option><option>1000</option></select></label></div> <!></section>', 1);
function El(e, t) {
  mi(t, !0);
  let n = Wt(t, "apiBase"), a = Wt(t, "id"), i = Wt(t, "onback"), s = Wt(t, "onunauthorized", 7, () => {
  }), o = /* @__PURE__ */ $(null), l = /* @__PURE__ */ $("loading"), d = /* @__PURE__ */ $(""), f = /* @__PURE__ */ $(0), v = /* @__PURE__ */ $(null), b = /* @__PURE__ */ $(""), y = /* @__PURE__ */ $(200), O = /* @__PURE__ */ $(null), I = /* @__PURE__ */ $("loading"), Q = /* @__PURE__ */ $(""), S = /* @__PURE__ */ $(0), z = /* @__PURE__ */ $(void 0);
  Hr(() => {
    r(z)?.focus();
  });
  const L = (U, J) => (U instanceof _n && U.status === 401 && s()(), U instanceof _n ? U.message : J);
  Hr(() => {
    const U = n(), J = a();
    r(f);
    const Pe = new AbortController();
    return _(l, "loading"), _(d, ""), Jr(U, `/containers/${encodeURIComponent(J)}`, Pe.signal).then(($e) => {
      _(o, $e, !0), _(l, "ready");
    }).catch(($e) => {
      Pe.signal.aborted || (_(d, L($e, "Der Container konnte nicht geladen werden."), !0), _(l, "error"));
    }), () => Pe.abort();
  }), Hr(() => {
    const U = n(), J = a();
    if (!(r(o)?.state === "running")) {
      _(v, null), _(b, "");
      return;
    }
    return Qd({
      intervalMs: 5e3,
      timeoutMs: 4e3,
      deps: Zd(),
      request: async ($e) => {
        _(v, await Jr(U, `/containers/${encodeURIComponent(J)}/stats`, $e), !0), _(b, "");
      },
      onerror: ($e) => {
        _(b, L($e, "Die Auslastung konnte nicht geladen werden."), !0);
      },
      onstop: () => {
      }
    });
  }), Hr(() => {
    const U = n(), J = a(), Pe = r(y);
    r(S);
    const $e = new AbortController();
    return _(I, "loading"), _(Q, ""), Jr(U, `/containers/${encodeURIComponent(J)}/logs?tail=${Pe}`, $e.signal).then((ot) => {
      _(O, ot, !0), _(I, "ready");
    }).catch((ot) => {
      $e.signal.aborted || (_(Q, L(ot, "Das Protokoll konnte nicht geladen werden."), !0), _(I, "error"));
    }), () => $e.abort();
  });
  const B = /* @__PURE__ */ ge(() => r(o) ? gl(r(o).state) : null), j = /* @__PURE__ */ ge(() => (r(o)?.env ?? []).map(Id)), bt = (U, J) => !U || U <= 0 ? "unbegrenzt" : J(U);
  var zt = {
    get apiBase() {
      return n();
    },
    set apiBase(U) {
      n(U), Mt();
    },
    get id() {
      return a();
    },
    set id(U) {
      a(U), Mt();
    },
    get onback() {
      return i();
    },
    set onback(U) {
      i(U), Mt();
    },
    get onunauthorized() {
      return s();
    },
    set onunauthorized(U = () => {
    }) {
      s(U), Mt();
    }
  }, Ie = wf(), be = de(Ie), Re = w(be);
  _l(Re, (U) => _(z, U), () => r(z));
  var st = u(Re, 2);
  g(be);
  var qe = u(be, 2);
  {
    var ur = (U) => {
      var J = Yi();
      c(U, J);
    }, _t = (U) => {
      var J = ro(), Pe = w(J), $e = T(Pe, !0), ot = u(Pe, 2);
      g(J), R(() => E($e, r(d))), P("click", ot, () => Ir(f)), c(U, J);
    };
    C(qe, (U) => {
      r(l) === "loading" && !r(o) ? U(ur) : r(l) === "error" && U(_t, 1);
    });
  }
  var Xt = u(qe, 2);
  {
    var dr = (U) => {
      var J = gf(), Pe = de(J), $e = w(Pe), ot = w($e), Lr = u(ot), ln = T(Lr, !0);
      g($e);
      var Et = u($e, 2), se = u(w(Et)), Me = T(se, !0), pt = u(se, 3), nt = T(pt, !0), Vt = u(pt, 3), Xe = T(Vt, !0), xt = u(Vt, 3), It = T(xt, !0), Yt = u(xt, 3), br = T(Yt, !0), Bt = u(Yt, 3), Ut = w(Bt);
      {
        var at = (X) => {
          var oe = ef();
          c(X, oe);
        }, Br = (X) => {
          var oe = yn("Nein");
          c(X, oe);
        };
        C(Ut, (X) => {
          r(o).privileged ? X(at) : X(Br, -1);
        });
      }
      g(Bt), g(Et), g(Pe);
      var cr = u(Pe, 2);
      {
        var vr = (X) => {
          var oe = nf(), jt = u(w(oe), 2);
          {
            var lt = (Ke) => {
              var We = tf(), $t = de(We), Tt = w($t), fe = w(Tt), Rt = u(w(fe)), Ct = T(Rt, !0);
              g(fe);
              var Wr = u(fe, 2), fn = w(Wr);
              let En;
              g(Wr), g(Tt);
              var Zn = u(Tt, 2), Bn = w(Zn), fa = u(w(Bn)), ca = T(fa);
              g(Bn);
              var xn = u(Bn, 2), ja = w(xn);
              let va;
              g(xn), g(Zn), g($t);
              var Ha = u($t, 2), Ga = u(w(Ha)), qa = T(Ga, !0), Ka = u(Ga, 3), Ci = T(Ka, !0), Ai = u(Ka, 3), Si = T(Ai, !0);
              g(Ha), kn(2), R(
                (p, x, k, H, G, m, ut, Ae, er) => {
                  E(Ct, p), Z(Wr, "aria-label", x), En = Js(fn, "", En, { width: k }), E(ca, `${H ?? ""}${G ?? ""}`), Z(xn, "aria-label", m), va = Js(ja, "", va, { width: ut }), E(qa, Ae), E(Ci, er), E(Si, r(v).pids);
                },
                [
                  () => ti(r(v).cpuPercent),
                  () => "Prozessor " + ti(r(v).cpuPercent),
                  () => to(r(v).cpuPercent) + "%",
                  () => Xr(r(v).memoryBytes),
                  () => r(v).memoryLimitBytes > 0 ? " von " + Xr(r(v).memoryLimitBytes) : "",
                  () => "Arbeitsspeicher " + ti(r(v).memoryPercent),
                  () => to(r(v).memoryPercent) + "%",
                  () => Xr(r(v).networkRxBytes),
                  () => Xr(r(v).networkTxBytes)
                ]
              ), c(Ke, We);
            }, ft = (Ke) => {
              var We = rf(), $t = T(We, !0);
              R(() => E($t, r(b))), c(Ke, We);
            }, Ht = (Ke) => {
              var We = Yi();
              c(Ke, We);
            };
            C(jt, (Ke) => {
              r(v) ? Ke(lt) : r(b) ? Ke(ft, 1) : Ke(Ht, -1);
            });
          }
          g(oe), c(X, oe);
        };
        C(cr, (X) => {
          r(o).state === "running" && X(vr);
        });
      }
      var Cr = u(cr, 2), Va = u(w(Cr), 2);
      {
        var Ri = (X) => {
          var oe = af();
          c(X, oe);
        }, Ya = (X) => {
          var oe = no();
          Je(oe, 21, () => r(o).ports ?? [], wt, (jt, lt) => {
            var ft = sf(), Ht = T(ft, !0);
            R((Ke) => E(Ht, Ke), [() => ml(r(lt))]), c(jt, ft);
          }), g(oe), c(X, oe);
        };
        C(Va, (X) => {
          (r(o).ports ?? []).length === 0 ? X(Ri) : X(Ya, -1);
        });
      }
      g(Cr);
      var sa = u(Cr, 2), Le = u(w(sa), 2);
      {
        var qn = (X) => {
          var oe = of();
          c(X, oe);
        }, Kn = (X) => {
          var oe = no();
          Je(oe, 21, () => r(o).networks ?? [], wt, (jt, lt) => {
            var ft = uf(), Ht = w(ft, !0), Ke = u(Ht);
            {
              var We = ($t) => {
                var Tt = lf(), fe = T(Tt);
                R(() => E(fe, `(${r(lt).ip ?? ""})`)), c($t, Tt);
              };
              C(Ke, ($t) => {
                r(lt).ip && $t(We);
              });
            }
            g(ft), R(() => E(Ht, r(lt).name)), c(jt, ft);
          }), g(oe), c(X, oe);
        };
        C(Le, (X) => {
          (r(o).networks ?? []).length === 0 ? X(qn) : X(Kn, -1);
        });
      }
      g(sa);
      var un = u(sa, 2), oa = u(w(un), 2);
      {
        var Wn = (X) => {
          var oe = df();
          c(X, oe);
        }, dn = (X) => {
          var oe = cf(), jt = w(oe), lt = u(w(jt));
          Je(lt, 21, () => r(o).mounts ?? [], wt, (ft, Ht) => {
            var Ke = ff(), We = w(Ke), $t = T(We, !0), Tt = u(We), fe = T(Tt, !0), Rt = u(Tt), Ct = T(Rt, !0), Wr = u(Rt), fn = T(Wr, !0);
            g(Ke), R(() => {
              E($t, r(Ht).type), E(fe, r(Ht).name || r(Ht).source), E(Ct, r(Ht).destination), E(fn, r(Ht).rw ? "Lesen und Schreiben" : "Nur lesen");
            }), c(ft, Ke);
          }), g(lt), g(jt), g(oe), c(X, oe);
        };
        C(oa, (X) => {
          (r(o).mounts ?? []).length === 0 ? X(Wn) : X(dn, -1);
        });
      }
      g(un);
      var Pr = u(un, 2), Mn = u(w(Pr), 2), la = u(w(Mn)), ua = T(la, !0), mn = u(la, 3), zn = T(mn, !0), Ln = u(mn, 3), da = T(Ln, !0);
      g(Mn), g(Pr);
      var bn = u(Pr, 2), Vr = u(w(bn), 2);
      {
        var Ua = (X) => {
          var oe = vf();
          c(X, oe);
        }, Qt = (X) => {
          var oe = hf(), jt = de(oe);
          Je(jt, 21, () => r(j), wt, (lt, ft) => {
            var Ht = pf(), Ke = de(Ht), We = T(Ke, !0), $t = u(Ke, 2), Tt = w($t, !0), fe = u(Tt);
            {
              var Rt = (Ct) => {
                var Wr = _f();
                c(Ct, Wr);
              };
              C(fe, (Ct) => {
                r(ft).secret && Ct(Rt);
              });
            }
            g($t), R(() => {
              E(We, r(ft).name), E(Tt, r(ft).value);
            }), c(lt, Ht);
          }), g(jt), kn(2), c(X, oe);
        };
        C(Vr, (X) => {
          r(j).length === 0 ? X(Ua) : X(Qt, -1);
        });
      }
      g(bn), R(
        (X, oe, jt, lt) => {
          E(ot, `${r(o).name ?? ""} `), Fr(Lr, 1, `badge ${r(B).tone ?? ""}`), E(ln, r(B).label), E(Me, r(o).image), E(nt, r(o).id), E(Xe, X), E(It, r(o).restartPolicy || "keine"), E(br, r(o).networkMode || "–"), E(ua, oe), E(zn, jt), E(da, lt);
        },
        [
          () => ri(r(o).created),
          () => bt(r(o).limits?.memoryBytes, Xr),
          () => bt(r(o).limits?.cpus, (X) => String(X).replace(".", ",")),
          () => bt(r(o).limits?.pidsLimit, String)
        ]
      ), c(U, J);
    };
    C(Xt, (U) => {
      r(o) && r(B) && U(dr);
    });
  }
  var nr = u(Xt, 2), fr = w(nr), Rr = u(w(fr), 2), mr = u(w(Rr)), gn = w(mr);
  gn.value = gn.__value = 100;
  var K = u(gn);
  K.value = K.__value = 200;
  var yt = u(K);
  yt.value = yt.__value = 500;
  var kt = u(yt);
  kt.value = kt.__value = 1e3, g(mr), An(mr), g(Rr), g(fr);
  var rt = u(fr, 2);
  {
    var zr = (U) => {
      var J = Yi();
      c(U, J);
    }, Ot = (U) => {
      var J = ro(), Pe = w(J), $e = T(Pe, !0), ot = u(Pe, 2);
      g(J), R(() => E($e, r(Q))), P("click", ot, () => Ir(S)), c(U, J);
    }, Lt = (U) => {
      var J = xf(), Pe = de(J);
      {
        var $e = (se) => {
          var Me = mf();
          c(se, Me);
        };
        C(Pe, (se) => {
          r(O).truncated && se($e);
        });
      }
      var ot = u(Pe, 2);
      {
        var Lr = (se) => {
          var Me = bf();
          c(se, Me);
        }, ln = /* @__PURE__ */ ge(() => r(O).text.trim() === ""), Et = (se) => {
          var Me = Ef(), pt = T(Me, !0);
          R(() => E(pt, r(O).text)), c(se, Me);
        };
        C(ot, (se) => {
          r(ln) ? se(Lr) : se(Et, -1);
        });
      }
      c(U, J);
    };
    C(rt, (U) => {
      r(I) === "loading" && !r(O) ? U(zr) : r(I) === "error" ? U(Ot, 1) : r(O) && U(Lt, 2);
    });
  }
  return g(nr), P("click", Re, function(...U) {
    i()?.apply(this, U);
  }), P("click", st, () => {
    Ir(f), Ir(S);
  }), Sn(mr, () => r(y), (U) => _(y, U)), c(e, Ie), bi(zt);
}
Ns(["click"]);
Ds(El, { apiBase: {}, id: {}, onback: {}, onunauthorized: {} }, [], [], { mode: "open" });
function xl(e, t, n) {
  const a = e.filter((i) => i !== t);
  return a.splice(Math.max(0, n), 0, t), a;
}
function ls() {
  return { alias: "", icon: "", tags: [], folder: "" };
}
function us(e, t) {
  return Object.hasOwn(e.cards, t) || (e.cards[t] = ls()), e.cards[t];
}
function yf(e, t, n, a, i) {
  us(e, t).folder = n, xl(a, t, i).forEach((s, o) => us(e, s).rank = o + 1);
}
function ao(e, t, n) {
  const a = Object.hasOwn(e.cards, t) ? e.cards[t] : ls(), i = Object.hasOwn(e.cards, n) ? e.cards[n] : ls();
  return (a.rank || 1 / 0) - (i.rank || 1 / 0) || (a.alias || t).localeCompare(i.alias || n, "de", { numeric: !0 });
}
const kf = /* @__PURE__ */ new Map([
  ["immich", "📷"],
  ["immich-server", "📷"],
  ["paperless-ngx", "📄"],
  ["navidrome", "🎧"],
  ["audiobookshelf", "📚"],
  ["home-assistant", "🏠"],
  ["homeassistant", "🏠"],
  ["grafana", "📈"],
  ["prometheus", "📊"],
  ["uptime-kuma", "💓"],
  ["nextcloud", "☁️"],
  ["vaultwarden", "🔐"],
  ["minecraft-server", "🎮"],
  ["steam-headless", "🎮"],
  ["steamcmd", "🎮"],
  ["qbittorrent", "⬇️"],
  ["sabnzbd", "⬇️"],
  ["syncthing", "🔁"],
  ["pihole", "🛡️"],
  ["adguardhome", "🛡️"],
  ["gitea", "🛠️"],
  ["gitlab-ce", "🛠️"],
  ["code-server", "🛠️"],
  ["sonarr", "📺"],
  ["radarr", "🎬"]
]);
function io(e) {
  return kf.get(e.split("@")[0].split("/").pop()?.split(":")[0].toLowerCase() ?? "");
}
async function Tf(e) {
  if (e.size > 1048576 || !["image/png", "image/svg+xml"].includes(e.type)) throw Error("PNG oder SVG bis 1 MiB auswählen.");
  let t = e;
  if (e.type === "image/svg+xml") {
    const l = await e.text(), d = () => {
      throw Error("Für dieses SVG bitte eine PNG-Version verwenden.");
    };
    /<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(l) && d();
    const f = new DOMParser().parseFromString(l, "image/svg+xml").documentElement;
    (f.localName !== "svg" || f.namespaceURI !== "http://www.w3.org/2000/svg") && d();
    const v = [f, ...f.querySelectorAll("*")];
    v.length > 2e3 && d();
    for (const b of v) {
      ["svg", "g", "path", "circle", "line", "ellipse", "polygon", "polyline", "rect", "title", "desc", "defs", "linearGradient", "radialGradient", "stop", "clipPath"].includes(b.localName) || d();
      for (const y of b.attributes)
        (/^(on|style|href|src)/i.test(y.localName) || /url\s*\(\s*[^#]|javascript:|data:/i.test(y.value)) && d();
    }
    t = new Blob([new XMLSerializer().serializeToString(f)], { type: e.type });
  } else {
    const l = new DataView(await e.slice(0, 24).arrayBuffer());
    if (l.byteLength < 24 || l.getUint32(0) !== 2303741511 || l.getUint32(16) > 4096 || l.getUint32(20) > 4096) throw Error("PNG mit maximal 4096 × 4096 Pixeln auswählen.");
  }
  const n = new Image();
  n.src = await new Promise((l, d) => {
    const f = new FileReader();
    f.onload = () => l(String(f.result)), f.onerror = d, f.readAsDataURL(t);
  }), await n.decode();
  const a = document.createElement("canvas");
  a.width = a.height = 80;
  const i = 80 / Math.max(n.naturalWidth, n.naturalHeight), s = n.naturalWidth * i, o = n.naturalHeight * i;
  return a.getContext("2d").drawImage(n, (80 - s) / 2, (80 - o) / 2, s, o), a.toDataURL("image/png").split(",")[1];
}
function Rf(e, t, n) {
  const a = { cpu: e.cpuPercent, ram: e.memoryBytes };
  if (n && t > n.time) {
    const i = (t - n.time) / 1e3;
    n.value.networkRxBytes <= e.networkRxBytes && (a.rx = (e.networkRxBytes - n.value.networkRxBytes) / i), n.value.networkTxBytes <= e.networkTxBytes && (a.tx = (e.networkTxBytes - n.value.networkTxBytes) / i);
  }
  return a;
}
function Cf(e, t, n) {
  const a = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  let l = !1, d = 0;
  async function f(y) {
    const O = new AbortController();
    i.set(y, O);
    try {
      const I = await Jr(e, "/containers/" + encodeURIComponent(y) + "/stats", O.signal);
      if (O.signal.aborted) return;
      const Q = performance.now();
      t(y, Rf(I, Q, s.get(y))), s.set(y, { time: Q, value: I });
    } catch (I) {
      if (O.signal.aborted) return;
      t(y), I instanceof _n && I.status === 401 && (l = !0, n()), I instanceof _n && I.status === 429 && (d = Date.now() + (I.retryAfterMs ?? 15e3));
    } finally {
      i.delete(y), a.has(y) && !O.signal.aborted && o.set(y, Date.now() + 7e3);
    }
  }
  function v() {
    if (!(l || document.hidden || Date.now() < d))
      for (const y of [...a].sort((O, I) => (o.get(O) ?? 0) - (o.get(I) ?? 0))) {
        if (i.size >= 2) return;
        !i.has(y) && (o.get(y) ?? 0) <= Date.now() && f(y);
      }
  }
  let b;
  return {
    show(y) {
      a.add(y), b ??= setInterval(v, 350), v();
    },
    hide(y) {
      a.delete(y), i.get(y)?.abort(), o.delete(y), s.delete(y), a.size || (clearInterval(b), b = void 0);
    },
    close() {
      l = !0, clearInterval(b);
      for (const y of i.values()) y.abort();
    }
  };
}
var Af = /* @__PURE__ */ h('<div class="sortline"><button class="grip" draggable="true">⠿ Verschieben</button> <button class="mini">↑</button> <button class="mini">↓</button></div>'), Sf = /* @__PURE__ */ h('<img alt=""/>'), Nf = /* @__PURE__ */ on('<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v5l4 2"></path>'), Df = /* @__PURE__ */ on('<path d="M12 2 21 7v10l-9 5-9-5V7zM8.5 16V8l7 8V8"></path>'), Ff = /* @__PURE__ */ on('<path d="M4 21 16 7M7 17l-1-6 7-8q7-3 7 4l-3 5h-4l1 2-4 3z"></path>'), Of = /* @__PURE__ */ on('<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"></path>'), If = /* @__PURE__ */ on('<path d="M9 14c-3 3-6 0-7-7C1 1 7 2 12 4 17 2 23 1 22 7c-1 6-3 10-7 7M9 9v9c0 5 7 5 7-1h-3V9M6 9h1m10 0h1"></path>'), $f = /* @__PURE__ */ on('<circle cx="12" cy="12" r="10"></circle><ellipse cx="12" cy="12" rx="4" ry="10"></ellipse><path d="M2 12h20"></path>', 1), Mf = /* @__PURE__ */ on('<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"></path>', 1), zf = /* @__PURE__ */ on('<circle cx="12" cy="12" r="10"></circle><path d="M10 7v10l7-5z"></path>', 1), Lf = /* @__PURE__ */ on('<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"></path>'), Bf = /* @__PURE__ */ on('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><!></svg>'), Pf = /* @__PURE__ */ h('<input type="checkbox"/>'), Vf = /* @__PURE__ */ h('<button class="mini star" title="Favorit"> </button> <button class="mini"><svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 3h10l-1 8 3 3v1H5v-1l3-3zM12 15v7"></path></svg></button>', 1), Yf = /* @__PURE__ */ h("<button> </button>"), Uf = /* @__PURE__ */ h('<div class="tagline"></div>'), jf = /* @__PURE__ */ h('<div class="small mono"> </div>'), Hf = /* @__PURE__ */ h('<p class="small mono"> </p> <p class="small muted"> </p> <!>', 1), Gf = /* @__PURE__ */ h("<span>CPU <b> </b></span>"), qf = /* @__PURE__ */ h("<span>RAM <b> </b></span>"), Kf = /* @__PURE__ */ h('<span title="Empfangen / Senden"> </span>'), Wf = /* @__PURE__ */ h('<div class="usage"><!> <!> <!></div>'), Zf = /* @__PURE__ */ h('<span class="muted small">WebUI · lokal</span>'), Jf = /* @__PURE__ */ h('<a class="launch" target="_blank" rel="noopener noreferrer">WebUI öffnen ↗</a>'), Xf = /* @__PURE__ */ h('<span class="badge">Update läuft …</span>'), Qf = /* @__PURE__ */ h('<span class="badge">Prüfung läuft …</span>'), ec = /* @__PURE__ */ h('<span class="badge bad">Update fehlgeschlagen</span>'), tc = /* @__PURE__ */ h('<span class="badge bad">Prüfung fehlgeschlagen</span>'), rc = /* @__PURE__ */ h('<button class="badge warn">Update verfügbar</button>'), nc = /* @__PURE__ */ h('<span class="muted small">✓ Aktuell</span>'), ac = /* @__PURE__ */ h('<button class="plain">Anpassen</button>'), ic = /* @__PURE__ */ h('<button class="plain">Updates prüfen</button>'), sc = /* @__PURE__ */ h('<!> <div class="foot"><!> <!></div> <div><!> <!> <button class="plain"> </button></div>', 1), oc = /* @__PURE__ */ h('<div class="mono"> </div>'), Ui = /* @__PURE__ */ h("<div> </div>"), lc = /* @__PURE__ */ h('<button class="btn">Update vorbereiten</button>'), uc = /* @__PURE__ */ h("<div> </div> <!>", 1), dc = /* @__PURE__ */ h('<div class="extra muted"><div> </div> <!> <!> <!></div>'), fc = /* @__PURE__ */ h('<button class="btn">Wiederherstellen</button> <button class="btn danger">Sicherung entfernen</button>', 1), cc = /* @__PURE__ */ h('<button class="btn">Starten</button>'), vc = /* @__PURE__ */ h('<button class="btn">Stoppen</button> <button class="btn">Neu starten</button>', 1), so = /* @__PURE__ */ h('<button class="btn danger">Entfernen</button>'), _c = /* @__PURE__ */ h('<!> <button class="btn">Bearbeiten</button> <!>', 1), pc = /* @__PURE__ */ h('<span class="muted">In diesem Status sind keine Aktionen verfügbar.</span>'), hc = /* @__PURE__ */ h('<div class="controls"><!></div>'), gc = /* @__PURE__ */ h('<p class="small muted">Extern verwaltet · nur Anzeige</p>'), mc = /* @__PURE__ */ h('<p>Der Container und seine interne Schreibschicht werden endgültig entfernt. Images, Volumes und Host-Ordner bleiben erhalten.</p> <label>Zum Bestätigen den Namen eingeben<input autocomplete="off"/></label>', 1), bc = /* @__PURE__ */ h('<label>Freier Containername<input maxlength="63"/></label>'), ji = /* @__PURE__ */ h("<p> </p>"), Ec = /* @__PURE__ */ h("<!> <!> <p>Sichere gemeinsam genutzte App-Daten vor dem Wechsel.</p>", 1), xc = /* @__PURE__ */ h('<div class="confirm"><strong> </strong> <!> <div class="controls"><button class="btn">Abbrechen</button> <button> </button></div></div>'), oo = /* @__PURE__ */ h("<!> <!> <!>", 1), wc = /* @__PURE__ */ h('<section><!> <div class="row"><div class="identity"><span class="symbol" aria-hidden="true"><!></span> <div><button class="link" type="button"> </button> <div class="muted subtitle"> </div></div></div> <div class="markers"><!> <!> <span> </span></div></div> <!> <!> <!></section>'), yc = /* @__PURE__ */ h('<p class="muted"> </p>'), lo = /* @__PURE__ */ h('<button class="btn"> </button>'), kc = /* @__PURE__ */ h('<button class="btn">Startregeln</button>'), Tc = /* @__PURE__ */ h('<button class="btn"> </button> <!>', 1), uo = /* @__PURE__ */ h("<option> </option>"), Rc = /* @__PURE__ */ h('<select aria-label="Tag filtern"><option>Alle Tags</option><!></select>'), Cc = /* @__PURE__ */ h('<button class="btn">Ansicht ▾</button> <button class="btn"> </button> <button class="btn">+ Ordner</button>', 1), Ac = /* @__PURE__ */ h('<button class="badge warn"> </button>'), Sc = /* @__PURE__ */ h('<div class="summary muted"><!> </div>'), Ea = /* @__PURE__ */ h('<p class="alert" role="alert"> </p>'), Nc = /* @__PURE__ */ h('<div class="preferences panel"><div class="modes" role="group" aria-label="Darstellung"><button class="tab">Kacheln</button> <button class="tab">Liste</button> <button class="tab">Kompakt</button></div> <div class="modes" role="group" aria-label="Auslastung"><button class="tab">CPU</button> <button class="tab">RAM</button> <button class="tab">Netzwerk</button></div></div>'), Dc = /* @__PURE__ */ h('<button class="btn"><span>●</span> </button>'), Fc = /* @__PURE__ */ h('<div class="pins"><strong>Angeheftet</strong> <!></div>'), Oc = /* @__PURE__ */ h('<button class="plain fold"> </button>'), Ic = /* @__PURE__ */ h('<button class="grip" draggable="true">⠿</button> <button class="mini">↑</button> <button class="mini">↓</button>', 1), $c = /* @__PURE__ */ h('<img alt="" width="24" height="24"/>'), Mc = /* @__PURE__ */ h('<span class="badge warn"> </span>'), zc = /* @__PURE__ */ h('<button class="plain"> </button>'), Lc = /* @__PURE__ */ h('<div><!> <button class="groupname"><span aria-hidden="true"> <!></span> <span class="muted"> </span> <!></button> <!> <button class="plain">Bearbeiten</button></div>'), Bc = /* @__PURE__ */ h('<h2>Ohne Ordner <span class="muted"> </span></h2>'), Pc = /* @__PURE__ */ h('<div class="tiles"><!></div>'), Vc = /* @__PURE__ */ h('<p class="muted">Keine Container</p>'), Yc = /* @__PURE__ */ h("<!> <!>", 1), Uc = /* @__PURE__ */ h('Keine passenden Container. <button class="btn">Filter löschen</button>', 1), Hi = /* @__PURE__ */ h('<section class="panel"><!></section>'), Gi = /* @__PURE__ */ h('<button type="button" class="btn"> </button>'), jc = /* @__PURE__ */ h('<div class="picks"></div>'), Hc = /* @__PURE__ */ h('<label>Ordnername<input maxlength="48" required=""/></label> <!>', 1), Gc = /* @__PURE__ */ h('<p class="muted"> </p> <label>Anzeigename<input maxlength="64"/></label> <label>Ordner<select><option>Ohne Ordner</option><!></select></label> <label>Tags, mit Komma trennen<input placeholder="Privat, LAN, Test"/></label> <div class="picks"></div>', 1), qc = /* @__PURE__ */ h('<div class="picks"><img width="40" height="40" alt="Eigenes Icon"/><button type="button" class="plain">Bild entfernen</button></div>'), Kc = /* @__PURE__ */ h('<input type="search" aria-label="Auswahl durchsuchen" placeholder="Auswahl durchsuchen"/>'), Wc = /* @__PURE__ */ h('<small class="muted"> </small>'), Zc = /* @__PURE__ */ h('<label><input type="checkbox"/> <span> <!><!></span></label>'), Jc = /* @__PURE__ */ h('<fieldset><legend> </legend> <!> <div class="members"></div></fieldset>'), Xc = /* @__PURE__ */ h('<p class="muted">Beim Auflösen bleiben alle Container unter „Ohne Ordner“ erhalten.</p>'), Qc = /* @__PURE__ */ h('<button type="button" class="btn danger"> </button>'), ev = /* @__PURE__ */ h('<dialog aria-labelledby="edit-title"><form><h2 id="edit-title"> </h2> <!> <label>Eigenes Icon · PNG oder SVG<input type="file" accept="image/png,image/svg+xml"/></label> <!> <label>Symbol<input maxlength="8" placeholder="Automatisch"/></label> <div class="picks"></div> <!> <!> <!> <div class="controls"><!> <button type="button" class="btn">Abbrechen</button> <button class="btn primary">Speichern</button></div></form></dialog>'), tv = /* @__PURE__ */ h('<div class="toolbar"><!> <input type="search" aria-label="Container suchen" placeholder="Name, Image oder Tag suchen"/> <select aria-label="Status filtern"><option> </option><option> </option><option>Inaktiv</option><option> </option><option> </option></select> <!> <!> <!></div> <!> <!> <!> <!> <!> <div></div> <!> <!>', 1), rv = /* @__PURE__ */ h('<p class="muted" role="status">Status wird geladen …</p>'), nv = /* @__PURE__ */ h('<dl class="kv"><dt>Dienst</dt> <dd role="status"><span> </span></dd> <dt>Engine-Version</dt><dd> </dd> <dt>Docker-Socket</dt><dd class="mono"> </dd> <dt>Plugin-Version</dt><dd> </dd></dl>'), av = /* @__PURE__ */ h('<section class="panel"><h2>Docker auf diesem Server</h2> <dl class="kv"><dt>Name</dt><dd> </dd> <dt>Version</dt><dd> </dd> <dt>Speichertreiber</dt><dd> </dd> <dt>Datenverzeichnis</dt><dd class="mono"> </dd> <dt>Container gesamt</dt><dd> </dd></dl></section>'), iv = /* @__PURE__ */ h('<section class="panel" aria-label="Docker-Status"><div class="bar"><h2>Docker-Engine</h2> <button class="btn" type="button"> </button></div> <!></section> <!>', 1), sv = /* @__PURE__ */ h('<button class="tab"> </button>'), ov = /* @__PURE__ */ h('<button class="tab">Container & Updates</button>'), lv = /* @__PURE__ */ h('<div class="submenu"><!> <!></div>'), uv = /* @__PURE__ */ h('<p class="muted" role="status">Lädt …</p>'), dv = /* @__PURE__ */ h('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), fv = /* @__PURE__ */ h('<p class="badge ok" role="status"> </p>'), cv = /* @__PURE__ */ h('<section class="panel"><h2>Frühere Containerstände</h2> <p class="muted">Die Sicherung enthält den alten Container. Eingebundene Ordner und Volumes werden gemeinsam genutzt. Änderungen an diesen Daten lassen sich hier nicht rückgängig machen.</p></section> <!>', 1), vv = /* @__PURE__ */ h('<p class="muted">Keine Images vorhanden.</p>'), _v = /* @__PURE__ */ h('<span class="muted">ohne Bezeichnung</span>'), pv = /* @__PURE__ */ h('<span class="badge ok">In Benutzung</span>'), hv = /* @__PURE__ */ h('<span class="badge muted">Ungenutzt</span>'), gv = /* @__PURE__ */ h('<tr><td><!><div class="mono muted"> </div></td><td> </td><td> </td><td><!></td></tr>'), mv = /* @__PURE__ */ h('<div class="table-wrap"><table><thead><tr><th>Bezeichnung</th><th>Größe</th><th>Erstellt</th><th>Verwendung</th></tr></thead><tbody></tbody></table></div>'), bv = /* @__PURE__ */ h('<div class="confirm"><label> <input/></label> <button class="btn">Abbrechen</button> <button class="btn danger">Entfernen bestätigen</button></div>'), Ev = /* @__PURE__ */ h('<p role="status"> </p>'), xv = /* @__PURE__ */ h('<h2>Eigenes Bridge-Netzwerk</h2> <p class="muted">Container im selben Netz erreichen sich über ihren Docker-Namen. Neue Ports werden dadurch nicht veröffentlicht.</p> <form class="controls"><label>nx-<input aria-label="Netzwerkname" required="" maxlength="44" placeholder="medien"/></label> <button class="btn">Netzwerk erstellen</button></form> <!> <!> <!>', 1), wv = /* @__PURE__ */ h('<p class="muted">Keine Netzwerke vorhanden.</p>'), yv = /* @__PURE__ */ h('<span class="muted"> </span>'), kv = /* @__PURE__ */ h("<div> <!></div>"), Tv = /* @__PURE__ */ h('<span class="muted">keine</span>'), Rv = /* @__PURE__ */ h('<tr><td> <div class="mono muted"> </div></td><td> <!></td><td class="mono"></td><td></td></tr>'), Cv = /* @__PURE__ */ h('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Adressbereich</th><th>Container</th></tr></thead><tbody></tbody></table></div>'), Av = /* @__PURE__ */ h('<section class="panel"><!> <!></section>'), Sv = /* @__PURE__ */ h('<p class="muted">Keine Volumes vorhanden.</p>'), Nv = /* @__PURE__ */ h('<tr><td class="mono"> </td><td> </td><td class="mono"> </td><td> </td><td> </td></tr>'), Dv = /* @__PURE__ */ h('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Pfad auf dem Server</th><th>Größe</th><th>Erstellt</th></tr></thead><tbody></tbody></table></div>'), Fv = /* @__PURE__ */ h('<div class="bar"><div class="tabs" role="group" aria-label="Bereiche von Docker"><button>Container</button> <button> </button> <!></div> <button class="btn" type="button"> </button></div> <div class="content"><!></div>', 1);
function Ov(e, t) {
  mi(t, !0);
  const n = [], a = [], i = (p, x = Eo) => {
    var k = Vn(), H = de(k);
    Je(
      H,
      19,
      x,
      (G) => G.idFull || G.id,
      (G, m, ut) => {
        const Ae = /* @__PURE__ */ ge(() => rt(r(m).name)), er = /* @__PURE__ */ ge(() => gl(r(m).state)), ar = /* @__PURE__ */ ge(() => r(m).state === "exited" || r(m).state === "created"), _r = /* @__PURE__ */ ge(() => r(m).state === "running" && !r(m).backup ? Md(r(m).ports, r(m).webUI, location.hostname) : void 0), Gt = /* @__PURE__ */ ge(() => $d(r(m).image)), je = /* @__PURE__ */ ge(() => r(m).image.split("@")[0].split("/").pop()?.split(":")[0]);
        var dt = wc();
        let Zt;
        var Ar = w(dt);
        {
          var Yr = (N) => {
            var D = Af(), M = w(D), q = u(M, 2), _e = u(q, 2);
            g(D), R(() => {
              Z(M, "aria-label", "Verschieben " + r(m).name), Z(q, "aria-label", r(m).name + " nach oben"), q.disabled = r(B) || r(ut) === 0, Z(_e, "aria-label", r(m).name + " nach unten"), _e.disabled = r(B) || r(ut) === x().length - 1;
            }), wn("dragstart", M, (Ge) => Yt(Ge, "card", r(m).name)), wn("dragend", M, br), P("click", M, () => cr("card", r(m).name)), P("click", q, () => xt(r(m).name, r(Ae).folder, r(ut) - 1)), P("click", _e, () => xt(r(m).name, r(Ae).folder, r(ut) + 1)), c(N, D);
          };
          C(Ar, (N) => {
            !r(m).backup && r(J) && !r(at) && N(Yr);
          });
        }
        var Sr = u(Ar, 2), Er = w(Sr), Nr = w(Er), Zr = w(Nr);
        {
          var Te = (N) => {
            var D = Sf();
            R(() => Z(D, "src", "data:image/png;base64," + r(Ae).picture)), c(N, D);
          }, Se = (N) => {
            var D = yn();
            R(() => E(D, r(Ae).icon)), c(N, D);
          }, ht = (N) => {
            var D = yn();
            R((M) => E(D, M), [() => io(r(m).image)]), c(N, D);
          }, qt = /* @__PURE__ */ ge(() => !r(m).backup && io(r(m).image)), tr = (N) => {
            var D = Bf(), M = w(D);
            {
              var q = (ue) => {
                var ze = Nf();
                c(ue, ze);
              }, _e = (ue) => {
                var ze = Df();
                c(ue, ze);
              }, Ge = (ue) => {
                var ze = Ff();
                c(ue, ze);
              }, mt = (ue) => {
                var ze = Of();
                c(ue, ze);
              }, Ne = (ue) => {
                var ze = If();
                c(ue, ze);
              }, Qe = (ue) => {
                var ze = $f();
                kn(2), c(ue, ze);
              }, Be = (ue) => {
                var ze = Mf();
                kn(), c(ue, ze);
              }, De = (ue) => {
                var ze = zf();
                kn(), c(ue, ze);
              }, Jt = (ue) => {
                var ze = Lf();
                c(ue, ze);
              };
              C(M, (ue) => {
                r(m).backup ? ue(q) : r(je) === "nginx" ? ue(_e, 1) : r(je) === "httpd" ? ue(Ge, 2) : r(je) === "redis" ? ue(mt, 3) : r(je) === "postgres" ? ue(Ne, 4) : r(Gt) === "web" ? ue(Qe, 5) : r(Gt) === "database" ? ue(Be, 6) : r(Gt) === "media" ? ue(De, 7) : ue(Jt, -1);
              });
            }
            g(D), c(N, D);
          };
          C(Zr, (N) => {
            r(Ae).picture && !r(m).backup ? N(Te) : r(Ae).icon && !r(m).backup ? N(Se, 1) : r(qt) ? N(ht, 2) : N(tr, -1);
          });
        }
        g(Nr);
        var He = u(Nr, 2), Ve = w(He), Ze = T(Ve, !0), gt = u(Ve, 2), ye = T(gt, !0);
        g(He), g(Er);
        var Ce = u(Er, 2), Ye = w(Ce);
        {
          var ct = (N) => {
            var D = Pf();
            wr(D);
            var M;
            R(() => {
              Z(D, "aria-label", "Auswählen " + r(m).name), M !== (M = r(m).idFull) && (D.value = (D.__value = M) ?? "");
            }), Qs(
              n,
              [],
              D,
              () => (r(m).idFull, r(Pr)),
              (q) => _(Pr, q)
            ), c(N, D);
          };
          C(Ye, (N) => {
            r(dn) && r(m).managed && !r(m).backup && N(ct);
          });
        }
        var Pt = u(Ye, 2);
        {
          var pr = (N) => {
            var D = Vf(), M = de(D), q = T(M, !0), _e = u(M, 2), Ge = T(_e);
            R(() => {
              Z(M, "aria-label", "Favorit " + r(m).name), Z(M, "aria-pressed", !!r(Ae).favorite), M.disabled = r(B), E(q, r(Ae).favorite ? "★" : "☆"), Z(_e, "title", r(Ae).pinned ? "Lösen" : "Anheften"), Z(_e, "aria-label", "Anheften " + r(m).name), Z(_e, "aria-pressed", !!r(Ae).pinned), _e.disabled = r(B), Z(Ge, "fill", r(Ae).pinned ? "currentColor" : "none");
            }), P("click", M, () => Xe(r(m).name, "favorite")), P("click", _e, () => Xe(r(m).name, "pinned")), c(N, D);
          };
          C(Pt, (N) => {
            r(L) && !r(m).backup && N(pr);
          });
        }
        var ir = u(Pt, 2), Dr = T(ir, !0);
        g(Ce), g(Sr);
        var V = u(Sr, 2);
        {
          var A = (N) => {
            var D = Uf();
            Je(D, 21, () => r(Ae).tags, wt, (M, q) => {
              var _e = Yf(), Ge = T(_e);
              R(() => {
                Z(_e, "aria-pressed", r(Ie) === r(q)), E(Ge, `#${r(q) ?? ""}`);
              }), P("click", _e, () => _(Ie, r(Ie) === r(q) ? "" : r(q), !0)), c(M, _e);
            }), g(D), c(N, D);
          };
          C(V, (N) => {
            !r(m).backup && r(Ae).tags.length && N(A);
          });
        }
        var Y = u(V, 2);
        {
          var ne = (N) => {
            var D = Hf(), M = de(D), q = T(M), _e = u(M, 2), Ge = T(_e, !0), mt = u(_e, 2);
            Je(mt, 17, () => r(m).mounts ?? [], wt, (Ne, Qe) => {
              var Be = jf(), De = T(Be);
              R(() => E(De, `${(r(Qe).name || r(Qe).source) ?? ""} → ${r(Qe).destination ?? ""}`)), c(Ne, Be);
            }), R(
              (Ne) => {
                E(q, `${r(m).name ?? ""} · Container erstellt ${Ne ?? ""}`), E(Ge, r(m).original ? "Ursprüngliche Neustartregel · " + r(m).originalPolicy : "Ältere Sicherung ohne ursprünglichen Namen und Neustartregel.");
              },
              [() => ri(r(m).created)]
            ), c(N, D);
          }, le = (N) => {
            var D = sc(), M = de(D);
            {
              var q = (te) => {
                const F = /* @__PURE__ */ ge(() => r(Et)[r(m).idFull]);
                var W = Wf(), pe = w(W);
                {
                  var ie = (me) => {
                    var Fe = Gf(), Nt = u(w(Fe)), we = T(Nt, !0);
                    g(Fe), R((Ee) => E(we, Ee), [() => r(F) ? ti(r(F).cpu) : "–"]), c(me, Fe);
                  };
                  C(pe, (me) => {
                    r(z).cpu && me(ie);
                  });
                }
                var ee = u(pe, 2);
                {
                  var re = (me) => {
                    var Fe = qf(), Nt = u(w(Fe)), we = T(Nt, !0);
                    g(Fe), R((Ee) => E(we, Ee), [() => r(F) ? Xr(r(F).ram) : "–"]), c(me, Fe);
                  };
                  C(ee, (me) => {
                    r(z).ram && me(re);
                  });
                }
                var he = u(ee, 2);
                {
                  var ce = (me) => {
                    var Fe = Kf(), Nt = T(Fe);
                    R((we, Ee) => E(Nt, `↓ ${we ?? ""} ↑ ${Ee ?? ""}`), [
                      () => r(F)?.rx != null ? Xr(r(F).rx) + "/s" : "–",
                      () => r(F)?.tx != null ? Xr(r(F).tx) + "/s" : "–"
                    ]), c(me, Fe);
                  };
                  C(he, (me) => {
                    r(z).network && me(ce);
                  });
                }
                g(W), ba(W, (me, Fe) => Me?.(me, Fe), () => r(m).idFull), c(te, W);
              };
              C(M, (te) => {
                r(ln) && r(m).state === "running" && te(q);
              });
            }
            var _e = u(M, 2), Ge = w(_e);
            {
              var mt = (te) => {
                var F = Zf();
                R(() => Z(F, "title", r(_r).url)), c(te, F);
              }, Ne = (te) => {
                var F = Jf();
                R(() => Z(F, "href", r(_r).url)), c(te, F);
              };
              C(Ge, (te) => {
                r(_r)?.local ? te(mt) : r(_r) && te(Ne, 1);
              });
            }
            var Qe = u(Ge, 2);
            {
              var Be = (te) => {
                const F = /* @__PURE__ */ ge(() => r(Le)?.results[r(m).idFull]);
                var W = Vn(), pe = de(W);
                {
                  var ie = (we) => {
                    var Ee = Xf();
                    c(we, Ee);
                  }, ee = (we) => {
                    var Ee = Qf();
                    c(we, Ee);
                  }, re = /* @__PURE__ */ ge(() => r(Le)?.busy && (!r(Le).only || r(Le).only.split(",").includes(r(m).idFull))), he = (we) => {
                    var Ee = ec();
                    c(we, Ee);
                  }, ce = (we) => {
                    var Ee = tc();
                    c(we, Ee);
                  }, me = (we) => {
                    var Ee = rc();
                    R(() => Ee.disabled = r(fe) || !!r(Le)?.installing), P("click", Ee, () => En(r(m), "update")), c(we, Ee);
                  }, Fe = /* @__PURE__ */ ge(() => Ln(r(F))), Nt = (we) => {
                    var Ee = nc();
                    R((vt) => Z(Ee, "title", vt), [() => da(r(F).checked)]), c(we, Ee);
                  };
                  C(pe, (we) => {
                    r(Le)?.installing === r(m).idFull ? we(ie) : r(re) ? we(ee, 1) : r(Le)?.failed?.[r(m).idFull] ? we(he, 2) : r(F)?.error ? we(ce, 3) : r(Fe) ? we(me, 4) : r(F) && we(Nt, 5);
                  });
                }
                c(te, W);
              };
              C(Qe, (te) => {
                y() && r(m).managed && te(Be);
              });
            }
            g(_e);
            var De = u(_e, 2);
            let Jt;
            var ue = w(De);
            {
              var ze = (te) => {
                var F = ac();
                R(() => {
                  F.disabled = r(B), Z(F, "aria-label", "Anpassen " + r(m).name);
                }), P("click", F, () => cr("card", r(m).name)), c(te, F);
              };
              C(ue, (te) => {
                r(L) && te(ze);
              });
            }
            var sr = u(ue, 2);
            {
              var At = (te) => {
                var F = ic();
                R(() => {
                  F.disabled = r(fe) || r(qn) || r(Le)?.busy || r(Le)?.installing === r(m).idFull, Z(F, "aria-label", "Updates prüfen für " + r(m).name);
                }), P("click", F, () => bn(r(m).idFull)), c(te, F);
              };
              C(sr, (te) => {
                y() && r(m).managed && te(At);
              });
            }
            var St = u(sr, 2), it = T(St);
            g(De), R(() => {
              Jt = Fr(De, 1, "tools", null, Jt, { opened: r(kt) === r(m).idFull }), Z(St, "aria-label", "Aktionen " + r(m).name), Z(St, "aria-expanded", r(kt) === r(m).idFull), St.disabled = r(fe), E(it, `Aktionen ${r(kt) === r(m).idFull ? "▴" : "▾"}`);
            }), P("click", St, () => {
              _(We, void 0), _(kt, r(kt) === r(m).idFull ? "" : r(m).idFull, !0);
            }), c(N, D);
          };
          C(Y, (N) => {
            r(m).backup ? N(ne) : N(le, -1);
          });
        }
        var ae = u(Y, 2);
        {
          var ve = (N) => {
            var D = oo(), M = de(D);
            {
              var q = (Be) => {
                var De = dc(), Jt = w(De), ue = T(Jt, !0), ze = u(Jt, 2);
                Je(
                  ze,
                  17,
                  () => r(m).ports ?? [],
                  wt,
                  (it, te) => {
                    var F = oc(), W = T(F, !0);
                    R((pe) => E(W, pe), [() => ml(r(te))]), c(it, F);
                  },
                  (it) => {
                    kn();
                    var te = yn("Keine Ports");
                    c(it, te);
                  }
                );
                var sr = u(ze, 2);
                Je(sr, 17, () => r(m).networks ?? [], wt, (it, te) => {
                  var F = Ui(), W = T(F);
                  R(() => E(W, `${r(te).name ?? ""} · ${(r(te).ip || "–") ?? ""}`)), c(it, F);
                });
                var At = u(sr, 2);
                {
                  var St = (it) => {
                    const te = /* @__PURE__ */ ge(() => r(Le)?.results[r(m).idFull]);
                    var F = uc(), W = de(F), pe = T(W, !0), ie = u(W, 2);
                    {
                      var ee = (he) => {
                        var ce = lc();
                        R(() => ce.disabled = r(fe) || r(Le)?.busy || !!r(Le)?.installing), P("click", ce, () => En(r(m), "update")), c(he, ce);
                      }, re = /* @__PURE__ */ ge(() => Ln(r(te)));
                      C(ie, (he) => {
                        r(re) && he(ee);
                      });
                    }
                    R((he) => E(pe, he), [
                      () => r(te)?.error || (r(te) ? "Geprüft · " + da(r(te).checked) : "Noch nicht geprüft")
                    ]), c(it, F);
                  };
                  C(At, (it) => {
                    y() && r(m).managed && it(St);
                  });
                }
                g(De), R(() => E(ue, r(m).status)), c(Be, De);
              };
              C(M, (Be) => {
                r(m).backup || Be(q);
              });
            }
            var _e = u(M, 2);
            {
              var Ge = (Be) => {
                var De = hc(), Jt = w(De);
                {
                  var ue = (At) => {
                    var St = fc(), it = de(St), te = u(it, 2);
                    R(() => {
                      it.disabled = r(fe), te.disabled = r(fe);
                    }), P("click", it, () => fn(r(m), "restore")), P("click", te, () => fn(r(m), "discard")), c(At, St);
                  }, ze = (At) => {
                    var St = _c(), it = de(St);
                    {
                      var te = (ee) => {
                        var re = cc();
                        R(() => re.disabled = r(fe)), P("click", re, () => En(r(m), "start")), c(ee, re);
                      }, F = (ee) => {
                        var re = vc(), he = de(re), ce = u(he, 2);
                        R(() => {
                          he.disabled = r(fe), ce.disabled = r(fe);
                        }), P("click", he, () => fn(r(m), "stop")), P("click", ce, () => fn(r(m), "restart")), c(ee, re);
                      };
                      C(it, (ee) => {
                        r(ar) ? ee(te) : ee(F, -1);
                      });
                    }
                    var W = u(it, 2), pe = u(W, 2);
                    {
                      var ie = (ee) => {
                        var re = so();
                        R(() => re.disabled = r(fe)), P("click", re, () => fn(r(m), "remove")), c(ee, re);
                      };
                      C(pe, (ee) => {
                        r(ar) && ee(ie);
                      });
                    }
                    R(() => W.disabled = r(fe)), P("click", W, () => En(r(m), "edit")), c(At, St);
                  }, sr = (At) => {
                    var St = pc();
                    c(At, St);
                  };
                  C(Jt, (At) => {
                    r(m).backup && r(ar) ? At(ue) : !r(m).backup && (r(ar) || r(m).state === "running") ? At(ze, 1) : At(sr, -1);
                  });
                }
                g(De), c(Be, De);
              }, mt = (Be) => {
                var De = gc();
                c(Be, De);
              };
              C(_e, (Be) => {
                b() && r(m).managed && r(m).idFull ? Be(Ge) : b() && Be(mt, 1);
              });
            }
            var Ne = u(_e, 2);
            {
              var Qe = (Be) => {
                const De = /* @__PURE__ */ ge(() => r(We).action), Jt = /* @__PURE__ */ ge(() => r(De) === "remove" || r(De) === "discard");
                var ue = xc(), ze = w(ue), sr = T(ze), At = u(ze, 2);
                {
                  var St = (re) => {
                    var he = mc(), ce = u(de(he), 2), me = u(w(ce));
                    wr(me), g(ce), R(() => me.disabled = r(fe)), Ur(me, () => r($t), (Fe) => _($t, Fe)), c(re, he);
                  }, it = (re) => {
                    var he = Ec(), ce = de(he);
                    {
                      var me = (Ee) => {
                        var vt = bc(), Kt = u(w(vt));
                        wr(Kt), g(vt), R(() => Kt.disabled = r(fe)), Ur(Kt, () => r(Tt), (xr) => _(Tt, xr)), c(Ee, vt);
                      };
                      C(ce, (Ee) => {
                        r(m).original || Ee(me);
                      });
                    }
                    var Fe = u(ce, 2);
                    {
                      var Nt = (Ee) => {
                        var vt = ji(), Kt = T(vt);
                        R(() => E(Kt, `Der aktuelle Container „${r(Tt) ?? ""}“ wird selbst zur Sicherung. ${r(We).current.state === "running" ? "Kurze Unterbrechung beim Wechsel. Der alte Stand wird gestartet." : "Der wiederhergestellte Container bleibt gestoppt."}`)), c(Ee, vt);
                      }, we = (Ee) => {
                        var vt = ji(), Kt = T(vt);
                        R(() => E(Kt, `Der Container wird unter „${r(Tt) ?? ""}“ ohne sofortigen Start wiederhergestellt.`)), c(Ee, vt);
                      };
                      C(Fe, (Ee) => {
                        r(We).current ? Ee(Nt) : Ee(we, -1);
                      });
                    }
                    kn(2), c(re, he);
                  }, te = (re) => {
                    var he = ji(), ce = T(he);
                    R(() => E(ce, `Die Anwendung wird ${r(De) === "restart" ? "kurz unterbrochen und neu gestartet" : "bis zum nächsten Start angehalten"}.`)), c(re, he);
                  };
                  C(At, (re) => {
                    r(Jt) ? re(St) : r(De) === "restore" ? re(it, 1) : re(te, -1);
                  });
                }
                var F = u(At, 2), W = w(F), pe = u(W, 2);
                let ie;
                var ee = T(pe, !0);
                g(F), g(ue), R(
                  (re) => {
                    E(sr, `${Wr[r(De)] ?? ""} · ${r(m).name ?? ""}`), W.disabled = r(fe), ie = Fr(pe, 1, "btn", null, ie, { danger: r(Jt) }), pe.disabled = re, E(ee, r(fe) ? "Bitte warten …" : Wr[r(De)] + " bestätigen");
                  },
                  [
                    () => r(fe) || r(Jt) && r($t) !== r(m).name || r(De) === "restore" && !r(Tt).trim()
                  ]
                ), P("click", W, () => _(We, void 0)), P("click", pe, () => En(r(m), r(De))), c(Be, ue);
              };
              C(Ne, (Be) => {
                r(We)?.id === r(m).idFull && Be(Qe);
              });
            }
            c(N, D);
          };
          C(ae, (N) => {
            (r(m).backup || r(kt) === r(m).idFull) && N(ve);
          });
        }
        g(dt), ba(dt, (N, D) => Bt?.(N, D), () => ({ folder: r(Ae).folder, name: r(m).name })), R(
          (N) => {
            Zt = Fr(dt, 1, "panel app-row", null, Zt, {
              target: r(ot) === "card:" + r(m).name,
              tile: !r(m).backup
            }), Z(dt, "aria-label", r(m).name), Z(Ve, "title", (r(Ae).alias ? r(Ae).alias + " · " : "") + r(m).name + " · " + r(m).image), Ve.disabled = r(fe), Z(Ve, "data-id", r(m).idFull || r(m).id), E(Ze, r(m).original || r(Ae).alias || r(m).name), Z(gt, "title", r(m).image), E(ye, N), Fr(ir, 1, `badge ${r(er).tone ?? ""}`), Z(ir, "title", r(m).status), E(Dr, r(er).label);
          },
          [
            () => r(Ae).alias ? r(m).name : r(Le)?.results[r(m).idFull]?.image?.replace("library/", "") || r(m).image.split("@")[0].replace("docker.io/library/", "")
          ]
        ), P("click", Ve, () => va(r(m))), c(G, dt);
      },
      (G) => {
        var m = yc(), ut = T(m, !0);
        R(() => E(ut, r(Qt) === "backups" ? "Noch keine Sicherungen vorhanden." : "Keine Container vorhanden.")), c(G, m);
      }
    ), c(p, k);
  }, s = (p) => {
    var x = tv(), k = de(x), H = w(k);
    {
      var G = (V) => {
        var A = Tc(), Y = de(A), ne = T(Y, !0), le = u(Y, 2);
        {
          var ae = (N) => {
            var D = lo(), M = T(D);
            R(() => {
              D.disabled = !r(Pr).length, E(M, `Aktionen (${r(Pr).length ?? ""})`);
            }), P("click", D, () => ua(r(mn).filter((q) => r(Pr).includes(q.idFull)))), c(N, D);
          }, ve = (N) => {
            var D = kc();
            P("click", D, () => ua(r(mn), !0)), c(N, D);
          };
          C(le, (N) => {
            r(dn) ? N(ae) : N(ve, -1);
          });
        }
        R(() => {
          Z(Y, "aria-pressed", r(dn)), E(ne, r(dn) ? "Auswahl beenden" : "Auswählen");
        }), P("click", Y, () => {
          _(dn, !r(dn)), _(Pr, [], !0);
        }), c(V, A);
      };
      C(H, (V) => {
        l() && r(mn).length && V(G);
      });
    }
    var m = u(H, 2);
    wr(m);
    var ut = u(m, 2), Ae = w(ut), er = T(Ae);
    Ae.value = Ae.__value = "";
    var ar = u(Ae), _r = T(ar);
    ar.value = ar.__value = "running";
    var Gt = u(ar);
    Gt.value = Gt.__value = "other";
    var je = u(Gt), dt = T(je);
    je.value = je.__value = "favorites";
    var Zt = u(je), Ar = T(Zt);
    Zt.value = Zt.__value = "updates", g(ut), An(ut);
    var Yr = u(ut, 2);
    {
      var Sr = (V) => {
        var A = Rc(), Y = w(A);
        Y.value = Y.__value = "";
        var ne = u(Y);
        Je(ne, 17, () => r(Ut), wt, (le, ae) => {
          var ve = uo(), N = T(ve, !0), D = {};
          R(() => {
            E(N, r(ae)), D !== (D = r(ae)) && (ve.value = (ve.__value = D) ?? "");
          }), c(le, ve);
        }), g(A), An(A), Sn(A, () => r(Ie), (le) => _(Ie, le)), c(V, A);
      };
      C(Yr, (V) => {
        r(Ut).length && V(Sr);
      });
    }
    var Er = u(Yr, 2);
    {
      var Nr = (V) => {
        var A = Cc(), Y = de(A), ne = u(Y, 2), le = T(ne, !0), ae = u(ne, 2);
        R(() => {
          Z(Y, "aria-expanded", r(Pe)), Z(ne, "aria-pressed", r(J)), ne.disabled = r(B) || r(at) && !r(J), E(le, r(J) ? "Fertig" : "Sortieren"), ae.disabled = r(B);
        }), P("click", Y, () => _(Pe, !r(Pe))), P("click", ne, () => {
          _(J, !r(J)), br();
        }), P("click", ae, () => cr("folder")), c(V, A);
      };
      C(Er, (V) => {
        r(L) && V(Nr);
      });
    }
    var Zr = u(Er, 2);
    {
      var Te = (V) => {
        var A = lo(), Y = T(A, !0);
        R(() => {
          A.disabled = r(fe) || r(qn) || r(Le)?.busy || !r(mn).length, E(Y, r(Le)?.busy && !r(Le).only ? "Prüfung läuft …" : "Alle Updates prüfen");
        }), P("click", A, () => bn("")), c(V, A);
      };
      C(Zr, (V) => {
        y() && V(Te);
      });
    }
    g(k);
    var Se = u(k, 2);
    {
      var ht = (V) => {
        var A = Sc(), Y = w(A);
        {
          var ne = (ae) => {
            var ve = Ac(), N = T(ve);
            R(() => E(N, `${r(zn) ?? ""} ${r(zn) === 1 ? "Container-Update" : "Container-Updates"}`)), P("click", ve, () => {
              _(zt, "updates"), _(bt, _(Ie, ""), !0);
            }), c(ae, ve);
          };
          C(Y, (ae) => {
            r(zn) && ae(ne);
          });
        }
        var le = u(Y);
        g(A), R((ae) => E(le, ` ${ae ?? ""}`), [
          () => r(Le)?.last ? "Letzte Gesamtprüfung · " + da(r(Le).last) : ""
        ]), c(V, A);
      };
      C(Se, (V) => {
        y() && (r(zn) || r(Le)?.last) && V(ht);
      });
    }
    var qt = u(Se, 2);
    {
      var tr = (V) => {
        var A = Ea(), Y = T(A, !0);
        R(() => E(Y, r(j) || r(Kn) || r(Le)?.error)), c(V, A);
      };
      C(qt, (V) => {
        (r(j) || r(Kn) || r(Le)?.error) && V(tr);
      });
    }
    var He = u(qt, 2);
    {
      var Ve = (V) => {
        var A = Nc(), Y = w(A), ne = w(Y), le = u(ne, 2), ae = u(le, 2);
        g(Y);
        var ve = u(Y, 2), N = w(ve), D = u(N, 2), M = u(D, 2);
        g(ve), g(A), R(() => {
          ne.disabled = r(B), Z(ne, "aria-pressed", !r(z).mode || r(z).mode === "tiles"), le.disabled = r(B), Z(le, "aria-pressed", r(z).mode === "list"), ae.disabled = r(B), Z(ae, "aria-pressed", r(z).mode === "compact"), N.disabled = r(B), Z(N, "aria-pressed", !!r(z).cpu), D.disabled = r(B), Z(D, "aria-pressed", !!r(z).ram), M.disabled = r(B), Z(M, "aria-pressed", !!r(z).network);
        }), P("click", ne, () => Vt("tiles")), P("click", le, () => Vt("list")), P("click", ae, () => Vt("compact")), P("click", N, () => nt("cpu")), P("click", D, () => nt("ram")), P("click", M, () => nt("network")), c(V, A);
      };
      C(He, (V) => {
        r(Pe) && V(Ve);
      });
    }
    var Ze = u(He, 2);
    {
      var gt = (V) => {
        var A = Fc(), Y = u(w(A), 2);
        Je(Y, 17, () => r(Lr), wt, (ne, le) => {
          const ae = /* @__PURE__ */ ge(() => rt(r(le).name));
          var ve = Dc(), N = w(ve);
          let D;
          var M = u(N);
          g(ve), R(() => {
            ve.disabled = r(fe), Z(ve, "title", r(le).name), D = Fr(N, 1, "", null, D, { online: r(le).state === "running" }), E(M, ` ${(r(ae).alias || r(le).name) ?? ""}`);
          }), P("click", ve, () => va(r(le))), c(ne, ve);
        }), g(A), c(V, A);
      };
      C(Ze, (V) => {
        r(Lr).length && !r(at) && V(gt);
      });
    }
    var ye = u(Ze, 2);
    {
      var Ce = (V) => {
        var A = Oc(), Y = T(A, !0);
        R(() => {
          A.disabled = r(B), E(Y, r(gn) ? "Alle aufklappen" : "Alle zuklappen");
        }), P("click", A, K), c(V, A);
      };
      C(ye, (V) => {
        r(z).folders.length > 1 && !r(at) && V(Ce);
      });
    }
    var Ye = u(ye, 2);
    let ct;
    Je(
      Ye,
      23,
      () => r(Br),
      (V) => V.name,
      (V, A, Y) => {
        var ne = Yc(), le = de(ne);
        {
          var ae = (M) => {
            var q = Lc();
            let _e;
            var Ge = w(q);
            {
              var mt = (ie) => {
                var ee = Ic(), re = de(ee), he = u(re, 2), ce = u(he, 2);
                R(() => {
                  Z(re, "aria-label", "Verschieben Ordner " + r(A).name), he.disabled = r(B) || r(Y) === 0, Z(he, "aria-label", "Ordner " + r(A).name + " nach oben"), ce.disabled = r(B) || r(Y) >= r(z).folders.length - 1, Z(ce, "aria-label", "Ordner " + r(A).name + " nach unten");
                }), wn("dragstart", re, (me) => Yt(me, "folder", r(A).name)), wn("dragend", re, br), P("click", re, () => cr("folder", r(A).name)), P("click", he, () => It(r(A).name, r(Y) - 1)), P("click", ce, () => It(r(A).name, r(Y) + 1)), c(ie, ee);
              };
              C(Ge, (ie) => {
                r(J) && !r(at) && ie(mt);
              });
            }
            var Ne = u(Ge, 2), Qe = w(Ne), Be = w(Qe), De = u(Be);
            {
              var Jt = (ie) => {
                var ee = $c();
                R(() => Z(ee, "src", "data:image/png;base64," + r(A).picture)), c(ie, ee);
              }, ue = (ie) => {
                var ee = yn();
                R(() => E(ee, r(A).icon || "📁")), c(ie, ee);
              };
              C(De, (ie) => {
                r(A).picture ? ie(Jt) : ie(ue, -1);
              });
            }
            g(Qe);
            var ze = u(Qe), sr = u(ze), At = T(sr, !0), St = u(sr, 2);
            {
              var it = (ie) => {
                var ee = Mc(), re = T(ee);
                R(() => E(re, `${r(A).count ?? ""} ${r(A).count === 1 ? "Update" : "Updates"}`)), c(ie, ee);
              };
              C(St, (ie) => {
                r(A).count && ie(it);
              });
            }
            g(Ne);
            var te = u(Ne, 2);
            {
              var F = (ie) => {
                var ee = zc(), re = T(ee, !0);
                R(() => {
                  Z(ee, "aria-label", "Aktionen " + r(A).name), E(re, r(at) ? "Treffer" : "Aktionen");
                }), P("click", ee, () => ua(r(A).list)), c(ie, ee);
              }, W = /* @__PURE__ */ ge(() => l() && r(A).list.some((ie) => ie.managed && !ie.backup));
              C(te, (ie) => {
                r(W) && ie(F);
              });
            }
            var pe = u(te, 2);
            g(q), ba(q, (ie, ee) => Bt?.(ie, ee), () => ({ folder: r(A).name })), R(() => {
              _e = Fr(q, 1, "groupbar", null, _e, { target: r(ot) === "folder:" + r(A).name }), Ne.disabled = r(B) || r(at), Z(Ne, "aria-expanded", !r(A).closed || r(at)), E(Be, `${r(A).closed && !r(at) ? "▸" : "▾"} `), E(ze, ` ${r(A).name ?? ""} `), E(At, r(A).list.length), pe.disabled = r(B), Z(pe, "aria-label", "Ordner bearbeiten " + r(A).name);
            }), P("click", Ne, () => Ri(r(A).name)), P("click", pe, () => cr("folder", r(A).name)), c(M, q);
          }, ve = (M) => {
            var q = Bc();
            let _e;
            var Ge = u(w(q)), mt = T(Ge, !0);
            g(q), ba(q, (Ne, Qe) => Bt?.(Ne, Qe), () => ({ folder: "" })), R(() => {
              _e = Fr(q, 1, "groupbar", null, _e, { target: r(ot) === "folder:" }), E(mt, r(A).list.length);
            }), c(M, q);
          };
          C(le, (M) => {
            r(A).name ? M(ae) : r(z).folders.length && M(ve, 1);
          });
        }
        var N = u(le, 2);
        {
          var D = (M) => {
            var q = Vn(), _e = de(q);
            {
              var Ge = (Ne) => {
                var Qe = Pc(), Be = w(Qe);
                i(Be, () => r(A).list), g(Qe), c(Ne, Qe);
              }, mt = (Ne) => {
                var Qe = Vc();
                c(Ne, Qe);
              };
              C(_e, (Ne) => {
                r(A).list.length ? Ne(Ge) : Ne(mt, -1);
              });
            }
            c(M, q);
          };
          C(N, (M) => {
            (!r(A).closed || r(at)) && M(D);
          });
        }
        c(V, ne);
      },
      (V) => {
        var A = Hi(), Y = w(A);
        {
          var ne = (ae) => {
            var ve = Uc(), N = u(de(ve));
            P("click", N, () => _(bt, _(Ie, _(zt, ""), !0), !0)), c(ae, ve);
          }, le = (ae) => {
            var ve = yn("Keine Container vorhanden.");
            c(ae, ve);
          };
          C(Y, (ae) => {
            r(at) ? ae(ne) : ae(le, -1);
          });
        }
        g(A), c(V, A);
      }
    ), g(Ye);
    var Pt = u(Ye, 2);
    {
      var pr = (V) => {
        bl(V, {
          get items() {
            return r(Mn);
          },
          get edit() {
            return r(la);
          },
          get call() {
            return l();
          },
          check: bn,
          close: (A, Y) => {
            _(Mn, void 0), Y && (_(Wn, Y, !0), _(Rt, "")), A && (_(Ct, A, !0), _(dn, !1), _(Pr, [], !0), Ir(lt));
          }
        });
      };
      C(Pt, (V) => {
        r(Mn) && l() && V(pr);
      });
    }
    var ir = u(Pt, 2);
    {
      var Dr = (V) => {
        var A = ev(), Y = w(A), ne = w(Y), le = T(ne, !0), ae = u(ne, 2);
        {
          var ve = (F) => {
            var W = Hc(), pe = de(W), ie = u(w(pe));
            wr(ie), g(pe);
            var ee = u(pe, 2);
            {
              var re = (he) => {
                var ce = jc();
                Je(ce, 21, () => Q, wt, (me, Fe) => {
                  var Nt = Gi(), we = T(Nt);
                  R(() => E(we, `${r(Fe)[1] ?? ""} ${r(Fe)[0] ?? ""}`)), P("click", Nt, () => {
                    _(st, r(Fe)[0], !0), _(qe, r(Fe)[1], !0), _(Lt, "");
                  }), c(me, Nt);
                }), g(ce), c(he, ce);
              };
              C(ee, (he) => {
                r(Re) || he(re);
              });
            }
            Ur(ie, () => r(st), (he) => _(st, he)), c(F, W);
          }, N = (F) => {
            var W = Gc(), pe = de(W), ie = T(pe), ee = u(pe, 2), re = u(w(ee));
            wr(re), g(ee);
            var he = u(ee, 2), ce = u(w(he)), me = w(ce);
            me.value = me.__value = "";
            var Fe = u(me);
            Je(Fe, 17, () => r(z).folders, wt, (vt, Kt) => {
              var xr = uo(), _a = T(xr), pa = {};
              R(() => {
                E(_a, `${r(Kt).icon ?? ""} ${r(Kt).name ?? ""}`), pa !== (pa = r(Kt).name) && (xr.value = (xr.__value = pa) ?? "");
              }), c(vt, xr);
            }), g(ce), An(ce), g(he);
            var Nt = u(he, 2), we = u(w(Nt));
            wr(we), g(Nt);
            var Ee = u(Nt, 2);
            Je(Ee, 21, () => r(Ut).slice(0, 12), wt, (vt, Kt) => {
              var xr = Gi(), _a = T(xr, !0);
              R(() => E(_a, r(Kt))), P("click", xr, () => _(_t, r(_t) ? r(_t) + ", " + r(Kt) : r(Kt), !0)), c(vt, xr);
            }), g(Ee), R(() => {
              E(ie, `Docker-Name · ${r(Re) ?? ""}`), Z(re, "placeholder", r(Re));
            }), Ur(re, () => r(st), (vt) => _(st, vt)), Sn(ce, () => r(ur), (vt) => _(ur, vt)), Ur(we, () => r(_t), (vt) => _(_t, vt)), c(F, W);
          };
          C(ae, (F) => {
            r(be) === "folder" ? F(ve) : F(N, -1);
          });
        }
        var D = u(ae, 2), M = u(w(D));
        g(D);
        var q = u(D, 2);
        {
          var _e = (F) => {
            var W = qc(), pe = w(W), ie = u(pe);
            g(W), R(() => Z(pe, "src", "data:image/png;base64," + r(Lt))), P("click", ie, () => _(Lt, "")), c(F, W);
          };
          C(q, (F) => {
            r(Lt) && F(_e);
          });
        }
        var Ge = u(q, 2), mt = u(w(Ge));
        wr(mt), g(Ge);
        var Ne = u(Ge, 2);
        Je(Ne, 21, () => S, wt, (F, W) => {
          var pe = Gi(), ie = T(pe, !0);
          R(() => {
            Z(pe, "aria-pressed", r(qe) === r(W)), E(ie, r(W));
          }), P("click", pe, () => {
            _(Lt, ""), _(qe, r(qe) === r(W) ? "" : r(W), !0);
          }), c(F, pe);
        }), g(Ne);
        var Qe = u(Ne, 2);
        {
          var Be = (F) => {
            var W = Jc(), pe = w(W), ie = T(pe), ee = u(pe, 2);
            {
              var re = (ce) => {
                var me = Kc();
                wr(me), Ur(me, () => r(mr), (Fe) => _(mr, Fe)), c(ce, me);
              };
              C(ee, (ce) => {
                r(Ot).length > 8 && ce(re);
              });
            }
            var he = u(ee, 2);
            Je(he, 21, () => r(Ot).filter((ce) => [ce.name, rt(ce.name).alias].join(" ").toLowerCase().includes(r(mr).trim().toLowerCase())), (ce) => ce.name, (ce, me) => {
              const Fe = /* @__PURE__ */ ge(() => rt(r(me).name));
              var Nt = Zc(), we = w(Nt);
              wr(we);
              var Ee, vt = u(we, 2), Kt = w(vt, !0), xr = u(Kt);
              {
                var _a = (cn) => {
                  var ha = yn();
                  R(() => E(ha, `· ${r(me).name ?? ""}`)), c(cn, ha);
                };
                C(xr, (cn) => {
                  r(Fe).alias && cn(_a);
                });
              }
              var pa = u(xr);
              {
                var wl = (cn) => {
                  var ha = Wc(), yl = T(ha);
                  R(() => E(yl, `aus ${r(Fe).folder ?? ""} verschieben`)), c(cn, ha);
                };
                C(pa, (cn) => {
                  r(Fe).folder && r(Fe).folder !== r(Re) && cn(wl);
                });
              }
              g(vt), g(Nt), R(() => {
                Ee !== (Ee = r(me).name) && (we.value = (we.__value = Ee) ?? ""), E(Kt, r(Fe).alias || r(me).name);
              }), Qs(
                a,
                [],
                we,
                () => (r(me).name, r(Rr)),
                (cn) => _(Rr, cn)
              ), c(ce, Nt);
            }), g(he), g(W), R(() => E(ie, `Container im Ordner (${r(Rr).length ?? ""})`)), c(F, W);
          };
          C(Qe, (F) => {
            r(be) === "folder" && r(Ot).length && F(Be);
          });
        }
        var De = u(Qe, 2);
        {
          var Jt = (F) => {
            var W = Ea(), pe = T(W, !0);
            R(() => E(pe, r(Xt))), c(F, W);
          };
          C(De, (F) => {
            r(Xt) && F(Jt);
          });
        }
        var ue = u(De, 2);
        {
          var ze = (F) => {
            var W = Xc();
            c(F, W);
          };
          C(ue, (F) => {
            r(Re) && r(be) === "folder" && F(ze);
          });
        }
        var sr = u(ue, 2), At = w(sr);
        {
          var St = (F) => {
            var W = Qc(), pe = T(W, !0);
            R(() => {
              W.disabled = r(B) || r(U), E(pe, r(be) === "card" ? "Zurücksetzen" : "Ordner auflösen");
            }), P("click", W, () => Va(!0)), c(F, W);
          };
          C(At, (F) => {
            r(Re) && F(St);
          });
        }
        var it = u(At, 2), te = u(it, 2);
        g(sr), g(Y), g(A), ba(A, (F) => sa?.(F)), R(() => {
          E(le, r(be) === "card" ? "Anzeige anpassen" : r(Re) ? "Ordner bearbeiten" : "Ordner erstellen"), M.disabled = r(B) || r(U), it.disabled = r(B) || r(U), te.disabled = r(B) || r(U);
        }), wn("cancel", A, (F) => {
          r(B) || r(U) ? F.preventDefault() : _(be, "");
        }), wn("submit", Y, (F) => {
          F.preventDefault(), Va();
        }), P("change", M, (F) => pt(F.currentTarget.files?.[0])), P("input", mt, () => _(Lt, "")), Ur(mt, () => r(qe), (F) => _(qe, F)), P("click", it, () => _(be, "")), c(V, A);
      };
      C(ir, (V) => {
        r(be) && V(Dr);
      });
    }
    R(
      (V, A) => {
        E(er, `Alle (${r(Ot).length ?? ""})`), E(_r, `Laufend (${V ?? ""})`), E(dt, `Favoriten (${A ?? ""})`), E(Ar, `Updates (${r(zn) ?? ""})`), ct = Fr(Ye, 1, "", null, ct, {
          compact: r(z).mode === "compact",
          listing: r(z).mode === "list",
          sorting: r(J) && !r(at)
        });
      },
      [
        () => r(Ot).filter((V) => V.state === "running").length,
        () => r(Ot).filter((V) => rt(V.name).favorite).length
      ]
    ), Ur(m, () => r(bt), (V) => _(bt, V)), Sn(ut, () => r(zt), (V) => _(zt, V)), c(p, x);
  };
  let o = Wt(t, "groupStatus"), l = Wt(t, "groupAction"), d = Wt(t, "layout"), f = Wt(t, "networkAction"), v = Wt(t, "manageList"), b = Wt(t, "containerAction"), y = Wt(t, "updateCheck"), O = Wt(t, "apiBase", 7, "/api/v1/plugins/docker"), I = Wt(t, "view", 7, "operation");
  const Q = [
    ["Medien", "🎬"],
    ["Datenbanken", "🗄️"],
    ["Netzwerk", "🌐"],
    ["Smart Home", "🏠"],
    ["Sicherung", "💾"],
    ["Entwicklung", "🛠️"],
    ["Monitoring", "📈"],
    ["Cloud", "☁️"],
    ["Gaming", "🕹️"],
    ["Downloads", "📥"],
    ["Archiv", "🗃️"]
  ], S = [
    ...Q.map((p) => p[1]),
    "📁",
    "🎧",
    "📷",
    "💬",
    "🔒",
    "🎮",
    "⚡",
    "📚"
  ];
  let z = /* @__PURE__ */ $(hr({ revision: 0, folders: [], cards: {} })), L = /* @__PURE__ */ $(!1), B = /* @__PURE__ */ $(!1), j = /* @__PURE__ */ $(""), bt = /* @__PURE__ */ $(""), zt = /* @__PURE__ */ $(""), Ie = /* @__PURE__ */ $(""), be = /* @__PURE__ */ $(""), Re = /* @__PURE__ */ $(""), st = /* @__PURE__ */ $(""), qe = /* @__PURE__ */ $(""), ur = /* @__PURE__ */ $(""), _t = /* @__PURE__ */ $(""), Xt = /* @__PURE__ */ $(""), dr = /* @__PURE__ */ $(""), nr = /* @__PURE__ */ $(void 0), fr = /* @__PURE__ */ $(""), Rr = /* @__PURE__ */ $(hr([])), mr = /* @__PURE__ */ $("");
  const gn = /* @__PURE__ */ ge(() => r(z).folders.length > 0 && r(z).folders.every((p) => p.closed));
  function K() {
    const p = vr();
    for (const x of p.folders) x.closed = !r(gn);
    Cr(p);
  }
  let yt = /* @__PURE__ */ $(!1), kt = /* @__PURE__ */ $("");
  Hr(() => {
    const p = d();
    if (!p || I() === "settings") return;
    let x = !0;
    return p().then((k) => {
      x && (_(z, k, !0), _(L, !0));
    }).catch(() => {
      x && _(j, "Persönliche Ansicht nicht verfügbar. Bitte Seite neu laden.");
    }), () => {
      x = !1;
    };
  });
  function rt(p) {
    return Object.hasOwn(r(z).cards, p) ? r(z).cards[p] : { alias: "", icon: "", tags: [], folder: "" };
  }
  let zr = /* @__PURE__ */ $(hr([]));
  const Ot = /* @__PURE__ */ ge(() => r(zr).filter((p) => !p.backup));
  let Lt = /* @__PURE__ */ $(""), U = /* @__PURE__ */ $(!1), J = /* @__PURE__ */ $(!1), Pe = /* @__PURE__ */ $(!1), $e = /* @__PURE__ */ $(void 0), ot = /* @__PURE__ */ $("");
  const Lr = /* @__PURE__ */ ge(() => r(Ot).filter((p) => rt(p.name).pinned).sort((p, x) => ao(r(z), p.name, x.name))), ln = /* @__PURE__ */ ge(() => !!(r(z).cpu || r(z).ram || r(z).network));
  let Et = /* @__PURE__ */ $(hr({}));
  const se = /* @__PURE__ */ ge(() => Cf(O(), (p, x) => r(Et)[p] = x, ca));
  Hr(() => {
    const p = r(se);
    return () => p.close();
  });
  function Me(p, x) {
    const k = r(se), H = new IntersectionObserver(([G]) => G.isIntersecting ? k.show(x) : k.hide(x));
    return H.observe(p), {
      destroy() {
        H.disconnect(), k.hide(x), delete r(Et)[x];
      }
    };
  }
  async function pt(p) {
    if (!(!p || r(U))) {
      _(U, !0), _(Xt, "");
      try {
        _(Lt, await Tf(p), !0), _(qe, "");
      } catch (x) {
        _(Xt, x instanceof Error ? x.message : "Bild nicht lesbar.", !0);
      } finally {
        _(U, !1);
      }
    }
  }
  function nt(p) {
    const x = vr();
    x[p] = !x[p], Cr(x);
  }
  function Vt(p) {
    const x = vr();
    x.mode = p, Cr(x);
  }
  function Xe(p, x) {
    const k = vr(), H = us(k, p);
    H[x] = !H[x], Cr(k);
  }
  function xt(p, x, k) {
    const H = vr(), G = r(Br).find((m) => m.name === x)?.list.map((m) => m.name) ?? [];
    yf(H, p, x, G, k), Cr(H);
  }
  function It(p, x) {
    const k = vr(), H = k.folders.find((G) => G.name === p);
    H && (k.folders = xl(k.folders, H, x), Cr(k));
  }
  function Yt(p, x, k) {
    if (!r(J) || r(at) || r(B) || !p.dataTransfer) {
      p.preventDefault();
      return;
    }
    p.dataTransfer.effectAllowed = "move", p.dataTransfer.setData("text/plain", k), _($e, { kind: x, name: k }, !0);
  }
  function br() {
    _($e, void 0), _(ot, "");
  }
  function Bt(p, x) {
    let k = x;
    const H = () => k.name ? "card:" + k.name : "folder:" + k.folder;
    function G() {
      return r($e) && !r(B) && !r(at) && r(J) && (r($e).kind === "card" || !k.name && k.folder);
    }
    function m(er) {
      G() && (er.preventDefault(), _(ot, H(), !0));
    }
    function ut() {
      r(ot) === H() && _(ot, "");
    }
    function Ae(er) {
      if (!G() || !r($e)) return;
      er.preventDefault();
      const { kind: ar, name: _r } = r($e);
      if (br(), ar === "folder") It(_r, r(z).folders.findIndex((Gt) => Gt.name === k.folder));
      else if (_r !== k.name) {
        const Gt = r(Br).find((je) => je.name === k.folder)?.list ?? [];
        xt(_r, k.folder, k.name ? Gt.findIndex((je) => je.name === k.name) : Gt.length);
      }
    }
    return p.addEventListener("dragover", m), p.addEventListener("dragleave", ut), p.addEventListener("drop", Ae), {
      update(er) {
        k = er;
      },
      destroy() {
        p.removeEventListener("dragover", m), p.removeEventListener("dragleave", ut), p.removeEventListener("drop", Ae);
      }
    };
  }
  const Ut = /* @__PURE__ */ ge(() => [...new Set(r(Ot).flatMap((p) => rt(p.name).tags))].sort()), at = /* @__PURE__ */ ge(() => !!(r(bt).trim() || r(zt) || r(Ie))), Br = /* @__PURE__ */ ge(() => {
    const p = /* @__PURE__ */ new Map();
    for (const x of r(Ot)) {
      const k = rt(x.name);
      r(zt) === "favorites" && !k.favorite || r(zt) === "updates" && !Ln(r(Le)?.results[x.idFull]) || r(zt) === "running" && x.state !== "running" || r(zt) === "other" && x.state === "running" || r(Ie) && !k.tags.includes(r(Ie)) || [x.name, x.image, k.alias, k.folder, ...k.tags].join(" ").toLowerCase().includes(r(bt).trim().toLowerCase()) && (p.has(k.folder) || p.set(k.folder, []), p.get(k.folder).push(x));
    }
    return [
      ...r(z).folders,
      { name: "", icon: "", closed: !1 }
    ].map((x) => {
      const k = p.get(x.name) ?? [];
      return k.sort((H, G) => ao(r(z), H.name, G.name)), {
        ...x,
        list: k,
        count: k.filter((H) => Ln(r(Le)?.results[H.idFull])).length
      };
    }).filter((x) => x.list.length || !r(at) && (x.name || r(J)));
  });
  function cr(p, x = "") {
    const k = rt(x), H = r(z).folders.find((G) => G.name === x);
    _(Re, x, !0), _(be, p, !0), _(Xt, ""), _(mr, ""), _(
      Rr,
      x && p === "folder" ? r(Ot).filter((G) => rt(G.name).folder === x).map((G) => G.name) : [],
      !0
    ), _(st, p === "card" ? k.alias : x, !0), _(qe, p === "card" ? k.icon : H?.icon ?? "", !0), _(Lt, (p === "card" ? k.picture : H?.picture) ?? "", !0), _(_t, k.tags.join(", "), !0), _(ur, k.folder, !0);
  }
  function vr() {
    return structuredClone(eu(r(z)));
  }
  async function Cr(p) {
    if (!(!d() || r(B))) {
      _(B, !0);
      try {
        if (new Blob([JSON.stringify(p)]).size > 2 * 1024 * 1024) throw Error("Ansicht zu groß. Bitte weniger eigene Bilder verwenden.");
        _(z, await d()(p), !0), _(be, ""), _(j, ""), r(Ie) && !r(Ut).includes(r(Ie)) && _(Ie, "");
      } catch (x) {
        const k = x instanceof Error ? x.message : "Speichern fehlgeschlagen.";
        r(be) ? _(Xt, k, !0) : _(j, k, !0);
      } finally {
        _(B, !1);
      }
    }
  }
  function Va(p = !1) {
    const x = vr(), k = r(st).trim();
    if (r(be) === "folder") {
      if (!p && (!k || x.folders.some((G) => G.name !== r(Re) && G.name.toLowerCase() === k.toLowerCase()))) {
        _(Xt, "Bitte einen freien Ordnernamen wählen.");
        return;
      }
      const H = x.folders.findIndex((G) => G.name === r(Re));
      if (H < 0) x.folders.push({
        name: k,
        picture: r(Lt),
        icon: r(qe).trim(),
        closed: !1
      });
      else {
        p ? x.folders.splice(H, 1) : x.folders[H] = {
          ...x.folders[H],
          name: k,
          picture: r(Lt),
          icon: r(qe).trim()
        };
        for (const G of Object.values(x.cards)) G.folder === r(Re) && (G.folder = p ? "" : k, p && delete G.rank);
      }
      if (!p) for (const G of r(Ot)) {
        const m = rt(G.name);
        r(Rr).includes(G.name) ? x.cards[G.name] = {
          ...m,
          folder: k,
          rank: m.folder === r(Re) && r(Re) ? m.rank : void 0
        } : r(Re) && m.folder === r(Re) && (x.cards[G.name].folder = "", delete x.cards[G.name].rank);
      }
    } else {
      const H = [
        ...new Set(r(_t).split(",").map((G) => G.trim()).filter(Boolean))
      ];
      if (H.length > 12 || H.some((G) => G.length > 32)) {
        _(Xt, "Maximal zwölf Tags mit je 32 Zeichen.");
        return;
      }
      p ? delete x.cards[r(Re)] : x.cards[r(Re)] = {
        ...rt(r(Re)),
        rank: r(ur) === rt(r(Re)).folder ? rt(r(Re)).rank : void 0,
        alias: k,
        folder: r(ur),
        picture: r(Lt),
        icon: r(qe).trim(),
        tags: H
      };
    }
    Cr(x);
  }
  function Ri(p) {
    const x = vr(), k = x.folders.find((H) => H.name === p);
    k && (k.closed = !k.closed, Cr(x));
  }
  async function Ya(p) {
    if (!f() || r(fe)) return;
    _(fe, !0), _(Rt, _(Ct, ""), !0);
    const x = p?.name ?? "nx-" + r(dr).trim();
    try {
      await f()(p ? {
        action: "remove",
        name: x,
        id: p.idFull,
        confirm: r(fr)
      } : { action: "create", name: x }), _(Ct, x + (p ? " entfernt." : " erstellt.")), _(dr, _(fr, ""), !0), _(nr, void 0), Ir(lt);
    } catch (k) {
      _(Rt, k instanceof Error ? k.message : "Netzwerk konnte nicht geändert werden.", !0);
    } finally {
      _(fe, !1);
    }
  }
  function sa(p) {
    p.showModal();
  }
  let Le = /* @__PURE__ */ $(void 0), qn = /* @__PURE__ */ $(!1), Kn = /* @__PURE__ */ $(""), un = 0, oa, Wn = /* @__PURE__ */ $(0);
  Hr(() => {
    const p = r(Wn), x = o();
    if (!p || !x) return;
    let k = !0, H;
    async function G() {
      try {
        const m = await x(p);
        if (!k) return;
        ["done", "failed", "canceled"].includes(m.state) ? (_(Wn, 0), _(Ct, m.message, !0), _(Rt, m.error ?? "", !0), Ir(lt)) : H = setTimeout(G, 1200);
      } catch {
        k && (_(Wn, 0), _(Rt, "Status unter Aufträge prüfen."));
      }
    }
    return G(), () => {
      k = !1, clearTimeout(H);
    };
  });
  let dn = /* @__PURE__ */ $(!1), Pr = /* @__PURE__ */ $(hr([])), Mn = /* @__PURE__ */ $(void 0), la = /* @__PURE__ */ $(!1);
  function ua(p, x = !1) {
    _(la, x, !0), _(Mn, p.filter((k) => k.managed && !k.backup), !0);
  }
  const mn = /* @__PURE__ */ ge(() => r(zr).filter((p) => p.managed && !p.backup)), zn = /* @__PURE__ */ ge(() => r(mn).filter((p) => Ln(r(Le)?.results[p.idFull])).length);
  function Ln(p) {
    return !!p?.latest && p.latest !== p.installed;
  }
  function da(p) {
    return new Date(p * 1e3).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" });
  }
  async function bn(p) {
    if (!y()) return;
    clearTimeout(oa);
    const x = ++un;
    _(qn, p !== void 0);
    try {
      const k = await y()(p);
      if (x !== un) return;
      r(Le)?.installing && !k.installing && Ir(lt), _(Le, k, !0), _(Kn, "");
    } catch (k) {
      x === un && (_(Kn, k instanceof Error ? k.message : "Prüfung fehlgeschlagen.", !0), _(Le, void 0));
    } finally {
      x === un && (_(qn, !1), oa = setTimeout(() => {
        bn();
      }, r(Le)?.busy || r(Le)?.installing ? 1200 : 3e4));
    }
  }
  Hr(() => {
    if (r(lt), y() && r(Qt) === "containers" && !r(X))
      return bn(), () => {
        un++, clearTimeout(oa);
      };
  });
  let Vr = /* @__PURE__ */ $(null);
  const Ua = [
    { id: "containers", label: "Container" },
    { id: "backups", label: "Sicherungen" },
    { id: "images", label: "Images" },
    { id: "networks", label: "Netzwerke" },
    { id: "volumes", label: "Volumes" }
  ];
  let Qt = /* @__PURE__ */ $("containers"), X = /* @__PURE__ */ $(null), oe = /* @__PURE__ */ $("loading"), jt = /* @__PURE__ */ $(""), lt = /* @__PURE__ */ $(0), ft = /* @__PURE__ */ $(!1);
  const Ht = /* @__PURE__ */ new Set();
  let Ke = /* @__PURE__ */ $(null), We = /* @__PURE__ */ $(void 0), $t = /* @__PURE__ */ $(""), Tt = /* @__PURE__ */ $(""), fe = /* @__PURE__ */ $(!1), Rt = /* @__PURE__ */ $(""), Ct = /* @__PURE__ */ $("");
  const Wr = {
    stop: "Stoppen",
    restart: "Neu starten",
    remove: "Entfernen",
    discard: "Sicherung entfernen",
    restore: "Wiederherstellen"
  };
  function fn(p, x) {
    _(Rt, _(Ct, _($t, ""), !0), !0), _(Tt, p.original || "recovered-" + p.idFull.slice(0, 12), !0), _(
      We,
      {
        id: p.idFull,
        action: x,
        current: r(zr).find((k) => k.name === p.original)
      },
      !0
    );
  }
  async function En(p, x) {
    if (!b() || r(fe)) return;
    _(Rt, _(Ct, ""), !0), _(fe, !0);
    const k = { id: p.idFull, name: p.name, state: p.state, action: x };
    x !== "start" && x !== "edit" && x !== "update" && (k.confirm = x === "remove" || x === "discard" ? r($t) : p.name), x === "restore" && (k.target = r(Tt), r(We)?.current && (k.current = r(We).current.idFull, k.currentState = r(We).current.state));
    try {
      await b()(k), _(We, void 0), x !== "edit" && x !== "update" && (_(
        Ct,
        x === "restore" ? "Wiederhergestellt als " + r(Tt) + "." : p.name + " · Aktion ausgeführt.",
        !0
      ), Ir(lt));
    } catch (H) {
      _(Rt, H instanceof Error ? H.message : "Aktion fehlgeschlagen.", !0);
    } finally {
      _(fe, !1);
    }
  }
  let Zn = /* @__PURE__ */ $(hr([])), Bn = /* @__PURE__ */ $(hr([])), fa = /* @__PURE__ */ $(hr([]));
  Hr(() => {
    const p = I() === "settings" ? "settings" : r(Qt), x = O();
    r(lt);
    const k = new AbortController();
    return Ht.has(p) ? _(ft, !0) : _(oe, "loading"), _(jt, ""), (async () => {
      try {
        p === "settings" ? (_(Vr, await Jr(x, "/status", k.signal), !0), _(
          Ke,
          r(Vr).reachable ? await Jr(x, "/info", k.signal).catch(() => null) : null,
          !0
        )) : p === "containers" || p === "backups" ? _(zr, await Jr(x, "/containers", k.signal) ?? [], !0) : p === "images" ? _(Zn, await Jr(x, "/images", k.signal) ?? [], !0) : p === "networks" ? _(Bn, await Jr(x, "/networks", k.signal) ?? [], !0) : _(fa, await Jr(x, "/volumes", k.signal) ?? [], !0), Ht.add(p), _(oe, "ready"), _(ft, !1);
      } catch (H) {
        if (k.signal.aborted) return;
        _(ft, !1), H instanceof _n && H.status === 401 && ca(), _(jt, H instanceof _n ? H.message : "Die Daten konnten nicht geladen werden.", !0), _(oe, "error");
      }
    })(), () => k.abort();
  });
  function ca() {
    t.$$host.dispatchEvent(new CustomEvent(Sd, { bubbles: !0, composed: !0 }));
  }
  let xn = /* @__PURE__ */ $(null);
  function ja(p) {
    _(yt, !1), _(We, void 0), _(Ct, _(Rt, ""), !0), _(nr, void 0), _(fr, ""), _(Qt, p, !0);
  }
  function va(p) {
    _(X, p.idFull || p.id, !0), _(xn, r(X), !0);
  }
  function Ha() {
    _(X, null);
  }
  Hr(() => {
    if (r(X) !== null || r(xn) === null || r(oe) !== "ready") return;
    const p = r(xn), x = t.$$host.shadowRoot, k = Array.from(x?.querySelectorAll("button[data-id]") ?? []).find((H) => H.dataset.id === p);
    k && (k.focus(), _(xn, null));
  });
  var Ga = {
    get groupStatus() {
      return o();
    },
    set groupStatus(p) {
      o(p), Mt();
    },
    get groupAction() {
      return l();
    },
    set groupAction(p) {
      l(p), Mt();
    },
    get layout() {
      return d();
    },
    set layout(p) {
      d(p), Mt();
    },
    get networkAction() {
      return f();
    },
    set networkAction(p) {
      f(p), Mt();
    },
    get manageList() {
      return v();
    },
    set manageList(p) {
      v(p), Mt();
    },
    get containerAction() {
      return b();
    },
    set containerAction(p) {
      b(p), Mt();
    },
    get updateCheck() {
      return y();
    },
    set updateCheck(p) {
      y(p), Mt();
    },
    get apiBase() {
      return O();
    },
    set apiBase(p = "/api/v1/plugins/docker") {
      O(p), Mt();
    },
    get view() {
      return I();
    },
    set view(p = "operation") {
      I(p), Mt();
    }
  }, qa = Vn(), Ka = de(qa);
  {
    var Ci = (p) => {
      var x = iv(), k = de(x), H = w(k), G = u(w(H), 2), m = T(G, !0);
      g(H);
      var ut = u(H, 2);
      {
        var Ae = (je) => {
          var dt = rv();
          c(je, dt);
        }, er = (je) => {
          var dt = Ea(), Zt = T(dt, !0);
          R(() => E(Zt, r(jt))), c(je, dt);
        }, ar = (je) => {
          var dt = nv(), Zt = u(w(dt), 2), Ar = w(Zt);
          let Yr;
          var Sr = T(Ar, !0);
          g(Zt);
          var Er = u(Zt, 3), Nr = T(Er, !0), Zr = u(Er, 3), Te = T(Zr, !0), Se = u(Zr, 3), ht = T(Se, !0);
          g(dt), R(() => {
            Yr = Fr(Ar, 1, "badge", null, Yr, { ok: r(Vr).reachable, warn: !r(Vr).reachable }), E(Sr, r(Vr).reachable ? "Erreichbar" : "Nicht erreichbar"), E(Nr, r(Vr).engineVersion || "Unbekannt"), E(Te, r(Vr).socket), E(ht, r(Vr).pluginVersion || "Unbekannt");
          }), c(je, dt);
        };
        C(ut, (je) => {
          r(oe) === "loading" ? je(Ae) : r(oe) === "error" ? je(er, 1) : r(Vr) && je(ar, 2);
        });
      }
      g(k);
      var _r = u(k, 2);
      {
        var Gt = (je) => {
          var dt = av(), Zt = u(w(dt), 2), Ar = u(w(Zt)), Yr = T(Ar, !0), Sr = u(Ar, 3), Er = T(Sr, !0), Nr = u(Sr, 3), Zr = T(Nr, !0), Te = u(Nr, 3), Se = T(Te, !0), ht = u(Te, 3), qt = T(ht, !0);
          g(Zt), g(dt), R(() => {
            E(Yr, r(Ke).name), E(Er, r(Ke).version), E(Zr, r(Ke).storageDriver), E(Se, r(Ke).rootDir), E(qt, r(Ke).containers.total);
          }), c(je, dt);
        };
        C(_r, (je) => {
          r(Ke) && je(Gt);
        });
      }
      R(() => {
        Z(k, "aria-busy", r(ft)), G.disabled = r(ft) || r(oe) === "loading", E(m, r(ft) ? "Aktualisiert …" : r(oe) === "error" ? "Erneut versuchen" : "Aktualisieren");
      }), P("click", G, () => Ir(lt)), c(p, x);
    }, Ai = (p) => {
      El(p, {
        get apiBase() {
          return O();
        },
        get id() {
          return r(X);
        },
        onback: Ha,
        onunauthorized: ca
      });
    }, Si = (p) => {
      var x = Fv(), k = de(x), H = w(k), G = w(H);
      let m;
      var ut = u(G, 2);
      let Ae;
      var er = T(ut), ar = u(ut, 2);
      {
        var _r = (Te) => {
          var Se = lv(), ht = w(Se);
          Je(ht, 17, () => Ua.slice(1), wt, (He, Ve) => {
            var Ze = sv(), gt = T(Ze, !0);
            R(() => {
              Ze.disabled = r(fe), E(gt, r(Ve).label);
            }), P("click", Ze, () => ja(r(Ve).id)), c(He, Ze);
          });
          var qt = u(ht, 2);
          {
            var tr = (He) => {
              var Ve = ov();
              P("click", Ve, () => v()?.()), c(He, Ve);
            };
            C(qt, (He) => {
              v() && He(tr);
            });
          }
          g(Se), c(Te, Se);
        };
        C(ar, (Te) => {
          r(yt) && Te(_r);
        });
      }
      g(H);
      var Gt = u(H, 2), je = T(Gt, !0);
      g(k);
      var dt = u(k, 2), Zt = w(dt);
      {
        var Ar = (Te) => {
          var Se = uv();
          c(Te, Se);
        }, Yr = (Te) => {
          var Se = dv(), ht = w(Se), qt = T(ht, !0), tr = u(ht, 2);
          g(Se), R(() => E(qt, r(jt))), P("click", tr, () => Ir(lt)), c(Te, Se);
        }, Sr = (Te) => {
          var Se = oo(), ht = de(Se);
          {
            var qt = (ye) => {
              var Ce = Ea(), Ye = T(Ce, !0);
              R(() => E(Ye, r(Rt))), c(ye, Ce);
            };
            C(ht, (ye) => {
              r(Rt) && ye(qt);
            });
          }
          var tr = u(ht, 2);
          {
            var He = (ye) => {
              var Ce = fv(), Ye = T(Ce, !0);
              R(() => E(Ye, r(Ct))), c(ye, Ce);
            };
            C(tr, (ye) => {
              r(Ct) && ye(He);
            });
          }
          var Ve = u(tr, 2);
          {
            var Ze = (ye) => {
              var Ce = cv(), Ye = u(de(Ce), 2);
              {
                let ct = /* @__PURE__ */ ge(() => r(zr).filter((Pt) => Pt.backup));
                i(Ye, () => r(ct));
              }
              c(ye, Ce);
            }, gt = (ye) => {
              s(ye);
            };
            C(Ve, (ye) => {
              r(Qt) === "backups" ? ye(Ze) : ye(gt, -1);
            });
          }
          c(Te, Se);
        }, Er = (Te) => {
          var Se = Hi(), ht = w(Se);
          {
            var qt = (He) => {
              var Ve = vv();
              c(He, Ve);
            }, tr = (He) => {
              var Ve = mv(), Ze = w(Ve), gt = u(w(Ze));
              Je(gt, 21, () => r(Zn), (ye) => ye.idFull || ye.id, (ye, Ce) => {
                var Ye = gv(), ct = w(Ye), Pt = w(ct);
                {
                  var pr = (M) => {
                    var q = Vn(), _e = de(q);
                    Je(_e, 17, () => r(Ce).tags ?? [], wt, (Ge, mt, Ne, Qe) => {
                      var Be = Ui(), De = T(Be, !0);
                      R(() => E(De, r(mt))), c(Ge, Be);
                    }), c(M, q);
                  }, ir = (M) => {
                    var q = _v();
                    c(M, q);
                  };
                  C(Pt, (M) => {
                    (r(Ce).tags ?? []).length > 0 ? M(pr) : M(ir, -1);
                  });
                }
                var Dr = u(Pt), V = T(Dr, !0);
                g(ct);
                var A = u(ct), Y = T(A, !0), ne = u(A), le = T(ne, !0), ae = u(ne), ve = w(ae);
                {
                  var N = (M) => {
                    var q = pv();
                    c(M, q);
                  }, D = (M) => {
                    var q = hv();
                    c(M, q);
                  };
                  C(ve, (M) => {
                    r(Ce).inUse ? M(N) : M(D, -1);
                  });
                }
                g(ae), g(Ye), R(
                  (M, q) => {
                    E(V, r(Ce).id), E(Y, M), E(le, q);
                  },
                  [
                    () => Xr(r(Ce).sizeBytes),
                    () => ri(r(Ce).created)
                  ]
                ), c(ye, Ye);
              }), g(gt), g(Ze), g(Ve), c(He, Ve);
            };
            C(ht, (He) => {
              r(Zn).length === 0 ? He(qt) : He(tr, -1);
            });
          }
          g(Se), c(Te, Se);
        }, Nr = (Te) => {
          var Se = Av(), ht = w(Se);
          {
            var qt = (Ze) => {
              var gt = xv(), ye = u(de(gt), 4), Ce = w(ye), Ye = u(w(Ce));
              wr(Ye), Z(Ye, "pattern", "[a-z0-9][a-z0-9_\\-]{0,43}"), g(Ce);
              var ct = u(Ce, 2);
              g(ye);
              var Pt = u(ye, 2);
              {
                var pr = (Y) => {
                  var ne = bv(), le = w(ne), ae = w(le), ve = u(ae);
                  wr(ve), g(le);
                  var N = u(le, 2), D = u(N, 2);
                  g(ne), R(() => {
                    E(ae, `Zum Entfernen ${r(nr).name ?? ""} eingeben`), N.disabled = r(fe), D.disabled = r(fe) || r(fr) !== r(nr).name;
                  }), Ur(ve, () => r(fr), (M) => _(fr, M)), P("click", N, () => _(nr, void 0)), P("click", D, () => Ya(r(nr))), c(Y, ne);
                };
                C(Pt, (Y) => {
                  r(nr) && Y(pr);
                });
              }
              var ir = u(Pt, 2);
              {
                var Dr = (Y) => {
                  var ne = Ea(), le = T(ne, !0);
                  R(() => E(le, r(Rt))), c(Y, ne);
                };
                C(ir, (Y) => {
                  r(Rt) && Y(Dr);
                });
              }
              var V = u(ir, 2);
              {
                var A = (Y) => {
                  var ne = Ev(), le = T(ne, !0);
                  R(() => E(le, r(Ct))), c(Y, ne);
                };
                C(V, (Y) => {
                  r(Ct) && Y(A);
                });
              }
              R((Y) => ct.disabled = Y, [() => r(fe) || !r(dr).trim()]), wn("submit", ye, (Y) => {
                Y.preventDefault(), Ya();
              }), Ur(Ye, () => r(dr), (Y) => _(dr, Y)), c(Ze, gt);
            };
            C(ht, (Ze) => {
              f() && Ze(qt);
            });
          }
          var tr = u(ht, 2);
          {
            var He = (Ze) => {
              var gt = wv();
              c(Ze, gt);
            }, Ve = (Ze) => {
              var gt = Cv(), ye = w(gt), Ce = u(w(ye));
              Je(Ce, 21, () => r(Bn), (Ye) => Ye.idFull || Ye.id, (Ye, ct) => {
                var Pt = Rv(), pr = w(Pt), ir = w(pr, !0), Dr = u(ir), V = T(Dr, !0);
                g(pr);
                var A = u(pr), Y = w(A, !0), ne = u(Y);
                {
                  var le = (N) => {
                    var D = so();
                    R(() => D.disabled = r(fe) || !!r(ct).containers?.length), P("click", D, () => {
                      _(nr, r(ct), !0), _(fr, "");
                    }), c(N, D);
                  };
                  C(ne, (N) => {
                    r(ct).managed && f() && N(le);
                  });
                }
                g(A);
                var ae = u(A);
                Je(
                  ae,
                  21,
                  () => r(ct).subnets ?? [],
                  wt,
                  (N, D) => {
                    var M = kv(), q = w(M, !0), _e = u(q);
                    {
                      var Ge = (mt) => {
                        var Ne = yv(), Qe = T(Ne);
                        R(() => E(Qe, `(Gateway ${r(D).gateway ?? ""})`)), c(mt, Ne);
                      };
                      C(_e, (mt) => {
                        r(D).gateway && mt(Ge);
                      });
                    }
                    g(M), R(() => E(q, r(D).subnet)), c(N, M);
                  },
                  (N) => {
                    kn();
                    var D = yn("–");
                    c(N, D);
                  }
                ), g(ae);
                var ve = u(ae);
                Je(
                  ve,
                  21,
                  () => r(ct).containers ?? [],
                  wt,
                  (N, D) => {
                    var M = Ui(), q = T(M, !0);
                    R(() => E(q, r(D).name)), c(N, M);
                  },
                  (N) => {
                    var D = Tv();
                    c(N, D);
                  }
                ), g(ve), g(Pt), R(() => {
                  E(ir, r(ct).name), E(V, r(ct).id), E(Y, r(ct).driver);
                }), c(Ye, Pt);
              }), g(Ce), g(ye), g(gt), c(Ze, gt);
            };
            C(tr, (Ze) => {
              r(Bn).length === 0 ? Ze(He) : Ze(Ve, -1);
            });
          }
          g(Se), c(Te, Se);
        }, Zr = (Te) => {
          var Se = Hi(), ht = w(Se);
          {
            var qt = (He) => {
              var Ve = Sv();
              c(He, Ve);
            }, tr = (He) => {
              var Ve = Dv(), Ze = w(Ve), gt = u(w(Ze));
              Je(gt, 21, () => r(fa), (ye) => ye.name, (ye, Ce) => {
                var Ye = Nv(), ct = w(Ye), Pt = T(ct, !0), pr = u(ct), ir = T(pr, !0), Dr = u(pr), V = T(Dr, !0), A = u(Dr), Y = T(A, !0), ne = u(A), le = T(ne, !0);
                g(Ye), R(
                  (ae, ve) => {
                    E(Pt, r(Ce).name), E(ir, r(Ce).driver), E(V, r(Ce).mountpoint), E(Y, ae), E(le, ve);
                  },
                  [
                    () => r(Ce).sizeBytes == null ? "nicht ermittelt" : Xr(r(Ce).sizeBytes),
                    () => ri(r(Ce).created)
                  ]
                ), c(ye, Ye);
              }), g(gt), g(Ze), g(Ve), c(He, Ve);
            };
            C(ht, (He) => {
              r(fa).length === 0 ? He(qt) : He(tr, -1);
            });
          }
          g(Se), c(Te, Se);
        };
        C(Zt, (Te) => {
          r(oe) === "loading" ? Te(Ar) : r(oe) === "error" ? Te(Yr, 1) : r(Qt) === "containers" || r(Qt) === "backups" ? Te(Sr, 2) : r(Qt) === "images" ? Te(Er, 3) : r(Qt) === "networks" ? Te(Nr, 4) : r(Qt) === "volumes" && Te(Zr, 5);
        });
      }
      g(dt), R(
        (Te) => {
          m = Fr(G, 1, "tab", null, m, { active: r(Qt) === "containers" }), G.disabled = r(fe), Ae = Fr(ut, 1, "tab", null, Ae, { active: r(Qt) !== "containers" }), Z(ut, "aria-expanded", r(yt)), E(er, `${Te ?? ""} ▾`), Gt.disabled = r(ft) || r(fe), E(je, r(ft) ? "Lädt …" : "Neu laden"), Z(dt, "aria-busy", r(ft));
        },
        [
          () => r(Qt) === "containers" ? "Weitere" : Ua.find((Te) => Te.id === r(Qt))?.label
        ]
      ), P("click", G, () => ja("containers")), P("click", ut, () => _(yt, !r(yt))), P("click", Gt, () => {
        _(We, void 0), _(Rt, _(Ct, ""), !0), Ir(lt);
      }), c(p, x);
    };
    C(Ka, (p) => {
      I() === "settings" ? p(Ci) : r(X) ? p(Ai, 1) : p(Si, -1);
    });
  }
  return c(e, qa), bi(Ga);
}
Ns(["click", "change", "input"]);
customElements.define("nexos-plugin-docker", Ds(
  Ov,
  {
    groupStatus: {},
    groupAction: {},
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
  Ju
));
