const sn = /* @__PURE__ */ Symbol("$state"), qs = /* @__PURE__ */ Symbol("component"), sl = /* @__PURE__ */ Symbol("legacy props"), js = /* @__PURE__ */ Symbol("attributes"), Si = /* @__PURE__ */ Symbol("class"), Fi = /* @__PURE__ */ Symbol("style"), Oi = /* @__PURE__ */ Symbol("text"), ca = /* @__PURE__ */ Symbol("form reset");
const ol = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), ka = 3, Ta = 8, ll = 1, ul = 2, Ks = 4, dl = 8, fl = 16, Ws = 1, Zs = "[", Js = "[!", Ii = "[?", Ki = "]", un = {}, Lt = /* @__PURE__ */ Symbol("uninitialized"), cl = "http://www.w3.org/1999/xhtml", Xs = !1;
function vl() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function Qa(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function _l() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function pl() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let ue = !1;
function Ir(e) {
  ue = e;
}
let ce;
function nr(e) {
  if (e === null)
    throw Qa(), un;
  return ce = e;
}
function ei() {
  return nr(/* @__PURE__ */ Br(ce));
}
function m(e) {
  if (ue) {
    if (/* @__PURE__ */ Br(ce) !== null)
      throw Qa(), un;
    ce = e;
  }
}
function tn(e = 1) {
  if (ue) {
    for (var t = e, n = ce; t--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ Br(n);
    ce = n;
  }
}
function $i(e = !0) {
  for (var t = 0, n = ce; ; ) {
    if (Pr(n) === Ta) {
      var a = Cn(n) ?? "";
      if (a === Ki) {
        if (t === 0) return n;
        t -= 1;
      } else (a === Zs || a === Js || // "[?" followed by the serialized error, for failed boundaries
      a.startsWith(Ii) || // "[1", "[2", etc. for if blocks
      a[0] === "[" && !isNaN(Number(a.slice(1)))) && (t += 1);
    }
    var i = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ Br(n)
    );
    e && ps(n), n = i;
  }
}
function Wi(e) {
  if (!e || Pr(e) !== Ta)
    throw Qa(), un;
  return Cn(e) ?? "";
}
var Ra = Array.isArray, hl = Array.prototype.indexOf, Gn = Array.prototype.includes, ti = Array.from, Ua = Object.keys, ga = Object.defineProperty, nn = Object.getOwnPropertyDescriptor, Qs = Object.getOwnPropertyDescriptors, eo = Object.prototype, gl = Array.prototype, ri = Object.getPrototypeOf, hs = Object.isExtensible;
const to = () => {
};
function ml(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function bl() {
  var e, t, n = new Promise((a, i) => {
    e = a, t = i;
  });
  return { promise: n, resolve: e, reject: t };
}
function El(e) {
  var t = Ie;
  if (t === null)
    return e;
  if ((t.f & 32768) === 0 && (t.f & 4) === 0)
    throw e;
  ni(e, t);
}
function ni(e, t) {
  if (e === un)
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
function xl(e, t, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function wl(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function yl() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function kl(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Tl() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Rl() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function ro() {
  throw new Error("https://svelte.dev/e/invalid_bundler_config");
}
function Cl() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Al() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Nl() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Dl() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let Zi = !1, Sl = !1, Ji = !1, Ut = null;
function Ha(e) {
  Ut = e;
}
function Xi(e, t = !1, n) {
  Ut = {
    p: Ut,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      Ie
    ),
    l: null
  };
}
function Qi(e) {
  var t = (
    /** @type {ComponentContext} */
    Ut
  ), n = t.e;
  if (n !== null) {
    t.e = null;
    for (var a of n)
      vo(a);
  }
  return e !== void 0 && (t.x = e), t.i = !0, Ut = t.p, es(e);
}
function es(e = {}) {
  return ga(e, qs, { value: !0 }), e;
}
function no() {
  return !0;
}
let yn = [];
function ao() {
  var e = yn;
  yn = [], ml(e);
}
function Yn(e) {
  if (yn.length === 0 && !_a) {
    var t = yn;
    queueMicrotask(() => {
      t === yn && ao();
    });
  }
  yn.push(e);
}
function Fl() {
  for (; yn.length > 0; )
    ao();
}
function io(e) {
  return e === this.v;
}
function so(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function oo(e) {
  return !so(e, this.v);
}
const Ol = [];
function Il(e, t = !1, n = !1) {
  return Ma(e, /* @__PURE__ */ new Map(), "", Ol, null, n);
}
function Ma(e, t, n, a, i = null, s = !1) {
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
    if (Ra(e)) {
      var l = (
        /** @type {Snapshot<any>} */
        Array(e.length)
      );
      t.set(e, l), i !== null && t.set(i, l);
      for (var d = 0; d < e.length; d += 1) {
        var u = e[d];
        d in e && (l[d] = Ma(u, t, n, a, null, s));
      }
      return l;
    }
    if (ri(e) === eo) {
      l = {}, t.set(e, l), i !== null && t.set(i, l);
      for (var c of Object.keys(e))
        l[c] = Ma(
          // @ts-expect-error
          e[c],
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
      return Ma(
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
let lo = null;
function $l(e, t, n, a) {
  var i = t.map(ai);
  {
    a(i);
    return;
  }
}
function Ml(e) {
  for (; e.merged !== null; ) e = e.merged;
  return e;
}
const zl = -7169;
function Yt(e, t) {
  e.f = e.f & zl | t;
}
function Ca(e) {
  (e.f & 512) !== 0 || e.edges === null ? Yt(e, 1024) : Yt(e, 4096);
}
// @__NO_SIDE_EFFECTS__
function ai(e) {
  var t = 2050;
  return Ie !== null && (Ie.f |= 524288), {
    ctx: Ut,
    deps: null,
    dv: null,
    edges: null,
    effects: null,
    equals: io,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      Lt
    ),
    wv: 0,
    parent: Ie,
    ac: null
  };
}
const gs = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function Oe(e) {
  const t = /* @__PURE__ */ ai(e);
  return wo(t), t;
}
// @__NO_SIDE_EFFECTS__
function Ll(e) {
  const t = /* @__PURE__ */ ai(e);
  return t.equals = oo, t;
}
function Bl(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var n = 0; n < t.length; n += 1)
      fr(
        /** @type {Effect} */
        t[n]
      );
  }
}
function ii(e) {
  var t = Ie, n = e.parent;
  if (!Xr && n !== null && e.v !== Lt && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (n.f & 24576) !== 0)
    return vl(), Ca(e), e.v;
  dn(n);
  try {
    return Bl(e), Ro(e);
  } finally {
    dn(t);
  }
}
function ma(e) {
  var t = (
    /** @type {Derived} */
    e
  );
  if (ds(t)) {
    var n = Mt?.records, a = n?.get(t);
    a !== void 0 && Ja(a.deps, a.dv) ? (n.delete(t), No(t, a)) : ii(t);
  }
}
function Ga(e) {
  var t = (
    /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
    kn
  ), n = t.get(e);
  if (n !== void 0 || dr !== null && (e.f & 512) === 0 && (n = iu(e), n !== void 0))
    return n;
  var a = Ea, i = (
    /** @type {Batch} */
    Mt
  ), s = (
    /** @type {Map<Value, BatchValue>} */
    Ge.get(e)
  ), o = s ?? e, l = s === void 0 ? (e.f & 67108864) !== 0 : s.assigned, d = (
    /** @type {DerivedRecord | undefined} */
    i.get_record(e)
  );
  return l && !us((d ?? e).deps, o.wv) ? n = o : d !== void 0 && Ja(d.deps, d.dv) ? n = d : s === void 0 && !l && e.dv !== null && Ja(e.deps, e.dv) ? n = e : (ii(e), n = /** @type {DerivedRecord | undefined} */
  i.records?.get(e) ?? e), (e.f & 512) !== 0 ? t.set(e, n) : dr !== null && su(e, n, a), n;
}
function Pl(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & 134217728) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = to), fs(t), as(t));
}
function uo(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && xa(t);
}
function qa(e, t) {
  var n = {
    f: 0,
    v: e,
    reactions: null,
    equals: io,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function z(e, t) {
  const n = qa(e);
  return wo(n), n;
}
// @__NO_SIDE_EFFECTS__
function fo(e, t = !1, n = !0) {
  const a = qa(e);
  return t || (a.equals = oo), a;
}
function va(e) {
  Ce !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!br || (Ce.f & 131072) !== 0) && no() && (Ce.f & 4325394) !== 0 && ($r === null || !$r.has(e)) && Nl();
}
function p(e, t, n = !1) {
  return va(e), rn(e, t, n);
}
function rn(e, t, n = !1) {
  let a = n ? er(t) : t;
  return ja(e, a, ha);
}
function Vl(e, t) {
  return va(e), ja(e, t, ha);
}
function ja(e, t, n = null) {
  var a = e.equals(t) && (e.f & 8388608) === 0, i = Ge?.get(e);
  if (!a || i !== void 0 && (i.e || !e.equals.call(i, t))) {
    var s = xr.ensure();
    (e.f & 67110914) === 2050 && ii(
      /** @type {Derived} */
      e
    ), s.capture(e, t, a, !1, n), Ie !== null && (Ie.f & 1024) !== 0 && (Ie.f & 96) === 0 && (ur === null ? nu([e]) : ur.push(e));
  } else Xr && co(e);
  return t;
}
function Sr(e, t = 1) {
  var n = r(e), a = t === 1 ? n++ : n--;
  return Vl(e, n), a;
}
function ms(e) {
  rn(e, e.v + 1);
}
let on = null, zn = null, He = null, Oa = null, ct = null;
function Mi(e) {
  ct = e;
}
function Ka(e) {
  var t = ct = {
    reverted_values: new Map(ct?.reverted_values),
    derived_cache: /* @__PURE__ */ new Map(),
    parent: ct
  };
  for (const [n, a] of e ?? []) t.reverted_values.set(n, a);
  return t;
}
function co(e) {
  for (var t = ct; t !== null; t = t.parent)
    t.reverted_values.delete(e), t.derived_cache.clear();
}
let Ge = null, kn = null, Mt = null, zi = null;
var pi = /* @__PURE__ */ new Set();
let _a = !1, pa = null, ha = null;
var bs = 0, xn = null, hi = 0;
let Yl = 1, gi = null, Es = 0;
const Li = [], Wa = [];
function Ul(e) {
  for (let t = Wa.length - 1; t >= 0; t--)
    e.wv >= Wa[t] && Li[t].push(e);
}
class xr {
  id = Yl++;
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
    zn === null ? on = zn = this : (zn.next = this, this.prev = zn), zn = this;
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
    if (He = Oa = this, this.#a.length > 0) {
      for (const H of this.#a) {
        var t = this.#t.get(H) ?? 0;
        t <= 1 ? this.#t.delete(H) : this.#t.set(H, t - 1);
      }
      this.#a.length = 0;
    }
    if (ct?.derived_cache.clear(), this.started = !0, gi = this.id, this.#s.size > 0) {
      for (const [H, Z] of this.#s) this.#b(H, Z);
      this.#s.clear();
    }
    this.activate();
    for (var n = pa = [], a = [], i = ha = [], s = Es + 1; this.#n.length > 0; ) {
      bs++ > 1e3 && (this.#_(), ql());
      var o = ++Es, l = this.#p(o);
      Li.push(l), Wa.push(o);
      try {
        for (let H = 0; H < l.length; H++) {
          var d = l[H];
          (d.f & 16384) === 0 && this.#g(d, n, a, o);
        }
      } catch (H) {
        const Z = this.#v();
        if (Z)
          this.#l(a), this.#l(n), this.#l(this.#n), this.#l(i);
        else {
          for (const j of this.#n)
            Yt(j, 1024);
          for (const j of i)
            Yt(j, 1024);
        }
        this.#n = [];
        for (const j of l)
          Bi(j, 0);
        throw Z || this.discard(), H;
      } finally {
        Li.pop(), Wa.pop();
      }
      if (this.#n.length > 0) {
        for (const H of a) this.#n.push(H);
        for (const H of n) this.#n.push(H);
        a.length = 0, n.length = 0;
      }
    }
    if (He = null, i.length > 0) {
      var u = xr.ensure();
      for (const H of i)
        (H.f & 1024) === 0 && u.schedule(H, 4096);
    }
    if (pa = null, ha = null, this.merge_requests.size > 0) {
      const H = Array.from(this.merge_requests, Ml).filter((Z) => Z !== this && Z.linked && !Z.is_fork).sort((Z, j) => Z.id - j.id);
      if (this.merge_requests.clear(), H.length > 0) {
        this.#l(a), this.#l(n);
        for (var c = this, b = H.length; b--; ) {
          var T = H[b];
          T !== c && (T.#w(c), c = T);
        }
        return c;
      }
    }
    if (this.#v()) {
      this.#l(a), this.#l(n);
      for (const H of this.#o)
        Bi(H, s);
      return i.length > 0 ? (
        /** @type {Batch} */
        /** @type {unknown} */
        He
      ) : null;
    }
    const O = this.#x();
    if (O)
      return this.#l(a), this.#l(n), O.#w(this), O;
    this.#k(!0), this.#y(this.#e);
    var A = Ia, te = Bn;
    try {
      Ia = !0;
      var w = xs(a);
      xs(n, w);
    } finally {
      Ia = A, Bn = te;
    }
    this.#i?.resolve();
    var ae = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      He
    );
    if (this.#t.size === 0 && (this.#n.length === 0 || ae !== null) && this.#_(), ae !== null && ct !== null)
      for (const [H, Z] of ct.reverted_values)
        ae.previous.get(H)?.wv !== Z.wv && ct.reverted_values.delete(H);
    return ae;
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
      var o = s.f, l = (o & 96) !== 0, d = l && s.wv < i, u = d || (o & 139264) !== 0 || this.#f(s);
      if (!u && s.fn !== null) {
        l ? (o & 64) !== 0 && (s.wv = i - 1) : (o & 4) !== 0 ? n.push(s) : ds(s) && xa(s);
        var c = s.first;
        if (c !== null) {
          s = c;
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
      i !== 0 && (this.#m(a, a.dv === null ? 4096 : i), Yt(a, 1024));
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
    var o = this.previous.get(t), l = Kl(this, t);
    o === void 0 && (o = l?.previous.get(t), o === void 0 && (t.v !== Lt || (t.f & 4194306) === 0) && (o = {
      v: t.v,
      wv: t.wv,
      e: (t.f & 8388608) !== 0,
      assigned: (t.f & 67108864) !== 0
    }), o !== void 0 && this.previous.set(t, o)), Xr ? co(t) : o !== void 0 && (ct?.reverted_values.set(t, o), ct?.derived_cache.clear());
    var d = {
      v: n,
      wv: a ? t.wv : ls(),
      e: i,
      // a write to a derived is an assignment
      assigned: (t.f & 2) !== 0,
      async: (t.f & 4194304) !== 0
    };
    this.current.set(t, d), Ia && (Bn ??= /* @__PURE__ */ new Set()).add(t), Ge?.set(t, d), a && os(), kn?.delete(
      /** @type {Derived} */
      t
    ), !this.is_fork && l !== null && l.previous.set(t, d), !this.is_fork && !a && l === null && Wl(t, d), a || (xn = null, hi = 0, this.mark(t, 2048, s), xn = null);
  }
  deactivate() {
    He = Oa = Ge = kn = Mt = null;
  }
  flush() {
    var t = Ka(this.previous);
    try {
      if (this.#c(), pi.size > 0)
        for (const n of pi)
          pi.delete(n), n.linked && !n.#d && n.#c();
    } finally {
      bs = 0, zi = null, pa = null, ha = null, ct = t.parent, this.deactivate();
    }
  }
  discard() {
    this.#y(this.#r);
    for (const t of this.async_deriveds.values())
      t.reject(gs);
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
      an?.size ? an : null
    );
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    (this.#r ??= /* @__PURE__ */ new Map()).set(
      t,
      an?.size ? an : null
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
    t === null || t.size === 0 || (oi(() => {
      for (const [a, i] of t) {
        if (i === null) {
          a(this);
          continue;
        }
        var n = Ka();
        for (const [s, o] of i)
          n.reverted_values.has(s) && n.reverted_values.set(s, o);
        try {
          a(this);
        } finally {
          ct = n.parent;
        }
      }
    }), t.clear());
  }
  settled() {
    return (this.#i ??= bl()).promise;
  }
  static ensure() {
    if (He === null) {
      const t = He = new xr();
      Oa === null && !_a && Yn(() => {
        t.started || t.flush();
      });
    }
    return He;
  }
  /**
   * Make this the current batch, and its view of the world the active one
   */
  activate() {
    He = this, Mt = this, gi !== this.id && (gi = null);
    {
      Ge = kn = null;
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
      if (hi += s, hi > 1e5 && xn === null && (xn = /* @__PURE__ */ new Set()), xn !== null) {
        if (xn.has(t)) return;
        xn.add(t);
      }
      for (var o = 0; o < s; o++) {
        var l = i[o], d = l.f, u = (d & 2048) === 0;
        if ((d & 2) !== 0) {
          u && Yt(l, n);
          var c = (
            /** @type {Derived} */
            l
          );
          kn?.delete(c), this.mark(c, 4096, a);
        } else if (u) {
          var b = (
            /** @type {Effect} */
            l
          );
          (d & 16) !== 0 && Kr !== null && (Yt(b, n), Kr.add(b)), a !== null ? (Yt(b, n), a.push(b)) : this.schedule(b, n);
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
    if (zi = t, Oa === this || !this.started && !this.is_fork && t === Ce) {
      this.#b(t, n);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && Mt === null) {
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
    (t.f & 2048) === 0 && Yt(t, n), this.#n.push(t);
  }
  /** @param {boolean} commit whether the effects' runs become global state */
  #k(t = !1) {
    var n = this.records;
    if (n !== null) {
      this.records = null;
      for (const [i, s] of n)
        if ((i.f & 16386) === 0) {
          var a = (i.f & 4194304) !== 0 && Ts(s) && !Ts(i);
          if (t && !a && (No(i, s), (i.f & 4194304) !== 0))
            for (let o = on; o !== null; o = o.next)
              o !== this && !o.records?.has(i) && o.async_deriveds.get(
                /** @type {Effect} */
                i
              )?.reject(gs);
          fu(i);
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
      t === null ? on = n : t.next = n, n === null ? zn = t : n.prev = t, this.linked = !1, this.#k();
    }
  }
}
let Hl = null;
function Qt(e) {
  return Gl(e);
}
function Gl(e) {
  var t = _a, n = Mt !== He ? Mt : null;
  _a = !0;
  try {
    for (var a; ; ) {
      if (Fl(), He === null)
        return (
          /** @type {T} */
          a
        );
      He.flush();
    }
  } finally {
    _a = t, Mt = n;
  }
}
function ql() {
  try {
    Tl();
  } catch (e) {
    ni(e, zi);
  }
}
var Ia = !1, Bn = null;
let Kr = null, an = null;
function jl(e) {
  if ((e.f & 32772) !== 4) return !1;
  for (var t = e.b; t !== null; t = t.parent)
    if (t.is_pending)
      return t.defer_effect(e), !0;
  return !1;
}
function xs(e, t = null) {
  var n = e.length;
  if (n === 0) return t;
  for (var a = 0; a < n; ) {
    var i = e[a++];
    if ((i.f & 24576) === 0 && // don't run if already marked for destruction in the next batch
    // (this can happen if an effect writes a value which e.g. makes an if block falsy)
    !He?.is_skipped(i) && !jl(i) && ds(i)) {
      Kr = /* @__PURE__ */ new Set();
      var s = ba;
      if (xa(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && is(i), Kr?.size > 0) {
        var o = ct;
        t !== null && Ka(t);
        var l = an;
        an = new Map(t);
        try {
          for (const u of Kr) {
            if ((u.f & 24576) !== 0 || He?.is_skipped(u)) continue;
            const c = [u];
            let b = u.parent;
            for (; b !== null; )
              Kr.has(b) && (Kr.delete(b), c.push(b)), b = b.parent;
            for (let T = c.length - 1; T >= 0; T--) {
              const O = c[T];
              (O.f & 24576) !== 0 || He?.is_skipped(O) || xa(O);
            }
          }
        } finally {
          an = l, Kr?.clear(), ct = o;
        }
      }
      if (ba !== s && He !== null && Bn !== null)
        for (const u of Bn) {
          var d = He.current.get(u);
          d !== void 0 && d.wv > s && (t ??= /* @__PURE__ */ new Map()).set(u, d);
        }
    }
    Bn?.clear();
  }
  return Kr = null, t;
}
function Kl(e, t) {
  for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t)); )
    n = n.next;
  return n;
}
function Wl(e, t) {
  os(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | 8388608 : e.f & -8388609, (e.f & 2) !== 0 && (e.f |= 67108864, Ca(
    /** @type {Derived} */
    e
  ));
}
function Bi(e, t) {
  if (!(t !== 0 && (e.f & 32) !== 0 && e.wv < t)) {
    Yt(e, 1024);
    for (var n = e.first; n !== null; )
      Bi(n, t), n = n.next;
  }
}
function Zl(e) {
  Ie === null && (Ce === null && kl(), yl()), Xr && wl();
}
function Jl(e, t) {
  var n = t.last;
  n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function Jr(e, t) {
  var n = Ie;
  n !== null && (n.f & 8192) !== 0 && (e |= 8192);
  var a = {
    ctx: Ut,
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
    r: lo
  }, i = a;
  if ((e & 4) !== 0)
    pa !== null ? pa.push(a) : xr.ensure().schedule(a, 2048);
  else if (t !== null) {
    try {
      xa(a);
    } catch (o) {
      throw fr(a), o;
    }
    i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && // either `null`, or a singular child
    (i.f & 524288) === 0 && (i = i.first, (e & 16) !== 0 && (e & 65536) !== 0 && i !== null && (i.f |= 65536));
  }
  if (i !== null && (i.parent = n, n !== null && Jl(i, n), Ce !== null && (Ce.f & 2) !== 0 && (e & 64) === 0)) {
    var s = (
      /** @type {Derived} */
      Ce
    );
    (s.effects ??= []).push(i);
  }
  return a;
}
function Xl() {
  return Ce !== null && !br;
}
function ts(e) {
  const t = Jr(8, null);
  return Yt(t, 1024), t.teardown = e, t;
}
function Wr(e) {
  Zl();
  var t = (
    /** @type {Effect} */
    Ie.f
  ), n = !Ce && (t & 32) !== 0 && Ut !== null && !Ut.i;
  if (n) {
    var a = (
      /** @type {ComponentContext} */
      Ut
    );
    (a.e ??= []).push(e);
  } else
    return vo(e);
}
function vo(e) {
  return Jr(4, e);
}
function Ql(e) {
  xr.ensure();
  const t = Jr(524352, e);
  return () => {
    fr(t);
  };
}
function eu(e) {
  xr.ensure();
  const t = Jr(524352, e);
  return (n = {}) => new Promise((a) => {
    n.outro ? Un(t, () => {
      fr(t), a(void 0);
    }) : (fr(t), a(void 0));
  });
}
function rs(e) {
  return Jr(4, e);
}
function Aa(e, t = 0) {
  return Jr(8 | t, e);
}
function C(e, t = [], n = [], a = []) {
  $l(a, t, n, (i) => {
    Jr(8, () => {
      e(...i.map(r));
    });
  });
}
function ns(e, t = 0) {
  var n = Jr(16 | t, e);
  return n;
}
function ln(e) {
  return Jr(524320, e);
}
function _o(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const n = Xr, a = si, i = ct, s = Ce;
    ys(!0), zr(null);
    try {
      t.call(null);
    } catch (o) {
      ni(o, e.parent);
    } finally {
      ys(n, a), Mi(i), zr(s);
    }
  }
}
function as(e, t = !1) {
  var n = e.first;
  for (e.first = e.last = null; n !== null; ) {
    var a = n.next;
    (n.f & 64) !== 0 ? po(n) : fr(n, t), n = a;
  }
}
function tu(e) {
  for (var t = e.first; t !== null; ) {
    var n = t.next;
    (t.f & 64) !== 0 ? (is(t), po(t)) : (t.f & 32) === 0 && fr(t), t = n;
  }
}
function po(e) {
  e.parent = e.prev = e.next = null, Ul(e);
}
function fr(e, t = !0) {
  var n = !1;
  (t || (e.f & 262144) !== 0) && e.nodes !== null && e.nodes.end !== null && (ru(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), n = !0), e.f |= 33554432, as(e, t && !n), fs(e);
  var a = e.nodes && e.nodes.t;
  if (a !== null)
    for (const s of a)
      s.stop();
  _o(e), e.f ^= 33554432, e.f |= 16384;
  var i = e.parent;
  i !== null && i.first !== null && is(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function ru(e, t) {
  for (; e !== null; ) {
    var n = e === t ? null : /* @__PURE__ */ Br(e);
    ps(
      /** @type {ChildNode} */
      e
    ), e = n;
  }
}
function is(e) {
  var t = e.parent, n = e.prev, a = e.next;
  n !== null && (n.next = a), a !== null && (a.prev = n), t !== null && (t.first === e && (t.first = a), t.last === e && (t.last = n));
}
function Un(e, t, n = !0) {
  var a = [];
  e.f |= 256, ho(e, a, !0);
  var i = () => {
    n && fr(e), t && t();
  }, s = a.length;
  if (s > 0) {
    var o = ct, l = () => {
      if (!--s) {
        var u = ct;
        try {
          o && (o.derived_cache.clear(), Mi(o)), i();
        } finally {
          o && Mi(u);
        }
      }
    };
    for (var d of a)
      d.out(l);
  } else
    i();
}
function ho(e, t, n) {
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
        ho(i, t, o ? n : !1);
      }
      i = s;
    }
  }
}
function Za(e) {
  e.f &= -257, go(e, !0);
}
function go(e, t) {
  if ((e.f & 256) === 0 && (e.f & 8192) !== 0) {
    e.f ^= 8192;
    var n = Zi;
    ((e.f & 1024) === 0 || n) && xr.ensure().schedule(e, 4096);
    for (var a = e.first; a !== null; ) {
      var i = a.next, s = (a.f & 65536) !== 0 || (a.f & 32) !== 0;
      go(a, s ? t : !1), a = i;
    }
    var o = e.nodes && e.nodes.t;
    if (o !== null)
      for (const l of o)
        (l.is_global || t) && l.in();
  }
}
function mo(e, t) {
  if (e.nodes)
    for (var n = e.nodes.start, a = e.nodes.end; n !== null; ) {
      var i = n === a ? null : /* @__PURE__ */ Br(n);
      Lr(t, n), n = i;
    }
}
let ws = !1;
function bo() {
  ws || (ws = !0, Uo(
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
            t[ca]?.();
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function Eo(e) {
  var t = Ce, n = Ie;
  zr(null), dn(null);
  try {
    return e();
  } finally {
    zr(t), dn(n);
  }
}
function ss(e, t, n, a = n) {
  e.addEventListener(t, () => Eo(n));
  const i = (
    /** @type {any} */
    e[ca]
  );
  i ? e[ca] = () => {
    i(), a(!0);
  } : e[ca] = () => a(!0), bo();
}
let Xr = !1, si = 0;
function ys(e, t = ba) {
  Xr = e, si = t;
}
let xo = { v: void 0, wv: 0, e: !1, assigned: !1 }, Ce = null, br = !1;
function zr(e) {
  Ce = e;
}
let Ie = null;
function dn(e) {
  Ie = e;
}
let $r = null;
function wo(e) {
  Ce !== null && ((Ce.f & 2097152) !== 0 || (Ce.f & 2) !== 0) && ($r ??= /* @__PURE__ */ new Set()).add(e);
}
let vt = null, rr = 0, Pn = null, ur = null;
function nu(e) {
  ur = e;
}
let ba = 1, Tn = 0, Rn = Tn;
function ks(e) {
  Rn = e;
}
let Mr = 0, dr = null, Ea = 0;
function os() {
  Mr !== 0 && (dr?.clear(), Ea++);
}
function au() {
  Mr = 0, dr = null;
}
function iu(e) {
  if (dr !== null) {
    var t = dr.get(e);
    if (t && t.entry.wv === t.wv) return t.entry;
  }
}
function su(e, t, n) {
  dr !== null && n === Ea && dr.set(e, { entry: t, wv: t.wv });
}
function ls(e = !1) {
  return e || os(), ++ba;
}
function yo(e) {
  return Ge === null ? (ma(e), e.wv) : (e.f & 2) !== 0 ? Ga(
    /** @type {Derived} */
    e
  ).wv : (Ge.get(e) ?? e).wv;
}
function Ja(e, t) {
  if (e !== null) {
    Mr !== 0 && Ge !== null && (Mr += t.length, Mr > 1e5 && (dr ??= /* @__PURE__ */ new Map()));
    for (var n = 0; n < t.length; n++)
      if (yo(e[n]) !== t[n]) return !1;
  }
  return !0;
}
function us(e, t, n = null) {
  if (e !== null)
    for (var a = 0; a < e.length; a++) {
      var i = e[a];
      if ((i.f & 2) === 0) {
        if (yo(i) > t) return !0;
        continue;
      }
      var s = (
        /** @type {Derived} */
        i
      );
      if (Ge === null ? ma(
        /** @type {Derived} */
        i
      ) : s = Ga(
        /** @type {Derived} */
        i
      ), s.wv > t) {
        var o = s === i ? (i.f & 67108864) !== 0 : !("dv" in s);
        if (o) return !0;
        if (n === null)
          n = /* @__PURE__ */ new Set();
        else if (n.has(s))
          continue;
        if (us(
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
function ko(e) {
  return (e.f & 4194320) !== 0 && Mt?.get_record(e) || e;
}
function ds(e) {
  var t = e.f;
  if ((t & 6144) === 0)
    return !1;
  if ((t & 67108864) !== 0) {
    if (us(e.deps, e.wv)) return !0;
  } else {
    if ((t & 2048) !== 0)
      return !0;
    var n = ko(e), a = n.deps, i = n.dv;
    if (i === null) return !0;
    if (Ge === null) {
      var s = Mr !== 0, o = Ea;
      if (s && (Mr += i.length, Mr > 1e5 && (dr ??= /* @__PURE__ */ new Map(), (t & 512) === 0 && dr.get(
        /** @type {Derived} */
        e
      ) === null)))
        return !1;
      for (var l = 0, d = i.length; l < d; l++) {
        var u = (
          /** @type {Value[]} */
          a[l]
        );
        if (ma(u), u.wv !== i[l]) return !0;
      }
      s && (t & 514) === 2 && o === Ea && dr?.set(
        /** @type {Derived} */
        e,
        null
      );
    } else if (!Ja(a, i))
      return !0;
  }
  return (t & 512) !== 0 && Yt(e, 1024), !1;
}
function To(e, t, n) {
  var a = e.reactions;
  if (a !== null && !($r !== null && $r.has(e)))
    for (var i = n === void 0 ? 2048 : 4096, s = 0; s < a.length; s++) {
      var o = a[s];
      if ((o.f & 2) !== 0) {
        var l = (
          /** @type {Derived} */
          o
        );
        if (n ??= /* @__PURE__ */ new Set(), n.has(l)) continue;
        n.add(l), To(l, t, n);
      } else t === o && xr.ensure().schedule(t, i);
    }
}
let Ln = null;
function Ts({ deps: e, dv: t }) {
  return t === null || t.some((n, a) => (
    /** @type {Value[]} */
    e[a].wv !== n
  ));
}
function ou(e) {
  return (e & 4194304) === 0 && (e & 32784) !== 32784 ? !1 : Mt !== null && Mt === He;
}
function Ro(e) {
  var t = vt, n = rr, a = Pn, i = ur, s = Ce, o = $r, l = Ut, d = br, u = Rn, c = e.f;
  vt = /** @type {null | Value[]} */
  null, rr = 0, Pn = null, ur = null, Ce = (c & 96) === 0 ? e : null, $r = null, Ha(e.ctx), br = !1, Rn = ++Tn;
  var b = Ln;
  Ln = null;
  try {
    e.f |= 2097152;
    var T = (
      /** @type {Function} */
      e.fn
    ), O = T();
    if (e.f |= 32768, Rs(e, c, O, !1), no() && ur !== null && !br && // bail out if the effect didn't read anything
    (vt !== null || rr > 0) && (e.f & 6146) === 0)
      for (var A = 0; A < /** @type {Source[]} */
      ur.length; A++)
        To(
          ur[A],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if (Tn++, s.deps !== null)
        for (let w = 0; w < n; w += 1)
          s.deps[w].rv = Tn;
      if (t !== null)
        for (const w of t)
          w.rv = Tn;
      ur !== null && (i === null ? i = ur : i.push(.../** @type {Source[]} */
      ur));
    }
    return O;
  } catch (w) {
    var te = w;
    try {
      te = El(w);
    } finally {
      Rs(e, c, te, te === w);
    }
    return te;
  } finally {
    Ln?.signal, e.f ^= 2097152, vt = t, rr = n, Pn = a, ur = i, Ce = s, $r = o, Ha(l), br = d, Rn = u, Ln = b;
  }
}
function Rs(e, t, n, a) {
  var i = e.deps, s = rr + (vt === null ? 0 : vt.length), o = e.dv;
  if ((e.f & 16384) === 0) {
    if ((t & 2) !== 0 && Xr) {
      for (var l = 0, d = 0; d < s; d++) {
        var u = d < rr ? (
          /** @type {Value[]} */
          i[d]
        ) : (
          /** @type {Value[]} */
          vt[d - rr]
        );
        l = Math.max(l, Io(u));
      }
      xo = {
        v: n,
        wv: l,
        e: a,
        assigned: (t & 67108864) !== 0
      };
      return;
    }
    if ((t & 2) !== 0 && Ge === null && on !== null && on.next !== null && Ao(
      /** @type {Derived} */
      e,
      t
    ), vt === null && Ge === null && o !== null && s === i?.length && e.edges === i && (t & 4194320) === 0) {
      for (var c = 0; c < s; c++) o[c] = i[c].wv;
      o.length !== s && (o.length = s), (t & 2) !== 0 && Co(
        /** @type {Derived} */
        e,
        n,
        a
      );
      return;
    }
    lu(e, t, s, n, a);
  }
}
function Co(e, t, n) {
  var a = e.f & -67108865;
  (n || (a & 8388608) !== 0 || !e.equals(t)) && (e.v = t, e.wv = ls(!0), a = n ? a | 8388608 : a & -8388609), e.f = a, Ca(e);
}
function lu(e, t, n, a, i) {
  var s = ou(t);
  if (Ge !== null && (t & 2) !== 0) {
    var o = Ge.get(
      /** @type {Derived} */
      e
    );
    o !== void 0 && o.wv !== /** @type {Derived} */
    e.wv && (s = !0);
  }
  var l = e.deps, d = l;
  (vt !== null || rr !== l?.length) && (d = rr === 0 ? vt : (
    /** @type {Value[]} */
    l.slice(0, rr).concat(vt ?? [])
  ));
  for (var u = !s && Ge === null && e.dv !== null ? e.dv : [], c = 0; c < n; c++) {
    var b = (
      /** @type {Value[]} */
      d[c]
    );
    u[c] = uu(b), Ge !== null && (t & 2) !== 0 && (u[c] !== b.wv || (b.f & 1026) === 2) && (s = !0);
  }
  u.length !== n && (u.length = n), !s && Ge !== null && (t & 2) !== 0 && Ao(
    /** @type {Derived} */
    e,
    t
  );
  var T = s || Do(e), O = Xl() && (e.f & 512) !== 0, A = e.edges;
  if (s && A !== null) {
    if (vt !== null) {
      e.edges = A = A.slice();
      for (b of vt)
        Gn.call(A, b) || (A.push(b), O && (b.reactions ??= []).push(e));
    }
  } else if (!T && A === l) {
    if (A !== null)
      for (c = rr; c < A.length; c++) Xa(e, A[c]);
    if (O && vt !== null)
      for (b of vt) (b.reactions ??= []).push(e);
    e.edges = d;
  } else {
    var te = new Set(d);
    if (T)
      for (var w = on; w !== null; w = w.next)
        for (b of w.records?.get(e)?.deps ?? []) te.add(b);
    var ae = T ? Array.from(te) : d;
    for (b of A ?? [])
      te.delete(b) || Xa(e, b);
    if (O)
      for (b of te) (b.reactions ??= []).push(e);
    e.edges = ae;
  }
  if (s) {
    var H = (
      /** @type {Batch} */
      Mt
    );
    (H.records ??= /* @__PURE__ */ new Map()).set(
      e,
      (t & 2) !== 0 ? {
        deps: d,
        dv: u,
        v: a,
        e: i,
        wv: du(
          /** @type {Derived} */
          e,
          H,
          a,
          i
        ),
        ac: Ln
      } : { deps: d, dv: u, ac: Ln }
    );
  } else
    e.deps = d, e.dv = u, (t & 2) !== 0 && (Co(
      /** @type {Derived} */
      e,
      a,
      i
    ), Mt?.records?.delete(e));
}
function Ao(e, t) {
  var n = e.dv;
  if (
    // no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
    !(n === null || n.length === 0 || // an assigned value isn't a run, see `get_view`
    (t & 67108864) !== 0)
  )
    for (var a, i = on; i !== null; i = i.next)
      i !== Mt && !i.records?.has(e) && (a ??= {
        deps: e.deps,
        dv: n.slice(),
        v: e.v,
        wv: e.wv,
        e: (t & 8388608) !== 0
      }, (i.records ??= /* @__PURE__ */ new Map()).set(e, a));
}
function uu(e) {
  if (Ge === null) return e.wv;
  if ((e.f & 2) !== 0) {
    var t = (
      /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
      kn
    ), n = t.get(
      /** @type {Derived} */
      e
    );
    return n !== void 0 ? n.wv : Pn?.get(
      /** @type {Derived} */
      e
    ) ?? -1;
  }
  return (Ge.get(e) ?? e).wv;
}
function du(e, t, n, a) {
  if (!a) {
    var i = (
      /** @type {DerivedRecord | undefined} */
      t.get_record(e)
    );
    if (i !== void 0 && !i.e && e.equals.call(i, n))
      return i.wv;
    if ((e.f & 8388608) === 0 && e.equals(n)) return e.wv;
  }
  return ls(!0);
}
function No(e, t) {
  if (e.deps = t.deps, e.dv = (e.f & 2) !== 0 ? t.dv.slice() : t.dv, (e.f & 2) !== 0) {
    var n = (
      /** @type {Derived} */
      e
    );
    n.v = t.v, n.wv = /** @type {number} */
    t.wv, n.f = (t.e ? n.f | 8388608 : n.f & -8388609) & -67108865, Ca(n);
  }
  e.ac = t.ac ?? null, t.ac = null;
}
function Do(e) {
  for (var t = on; t !== null; t = t.next)
    if (t.records?.has(e)) return !0;
  return !1;
}
function fu(e) {
  var t = e.edges, n = e.deps;
  if (!(t === n || Do(e))) {
    for (
      var a of
      /** @type {Value[]} */
      t
    )
      (n === null || !Gn.call(n, a)) && Xa(e, a);
    e.edges = n;
  }
}
function So(e, t) {
  var n = e.reactions ??= [];
  Gn.call(n, t) || n.push(t);
}
function Xa(e, t) {
  let n = t.reactions;
  if (n !== null) {
    var a = hl.call(n, e);
    if (a !== -1) {
      var i = n.length - 1;
      i === 0 ? n = t.reactions = null : (n[a] = n[i], n.pop());
    }
  }
  if (n === null && (t.f & 2) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (vt === null || !Gn.call(vt, t))) {
    var s = (
      /** @type {Derived} */
      t
    );
    (s.f & 512) !== 0 && (s.f ^= 512, kn?.delete(s)), s.v !== Lt && Ca(s), Pl(s), fs(s);
  }
}
function fs(e) {
  var t = e.edges;
  if (t !== null)
    for (var n = 0; n < t.length; n++)
      Xa(e, t[n]);
}
function xa(e) {
  var t = e.f;
  if ((t & 16384) === 0) {
    Yt(e, 1024);
    var n = Ie;
    Ie = e;
    try {
      if ((t & 16777232) !== 0 ? tu(e) : as(e), _o(e), (e.f & 16384) !== 0) return;
      var a = Ro(e);
      e.teardown = typeof a == "function" ? a : null, (t & 96) === 0 && (e.wv = ba);
      var i;
      Xs && Sl && (e.f & 2048) !== 0 && e.edges;
    } finally {
      Ie = n;
    }
  }
}
async function cu() {
  await Promise.resolve(), Qt();
}
function r(e) {
  var t = e.f, n = (t & 2) !== 0, a = !1, i = null;
  if (Ce !== null && !br) {
    var s = Ie !== null && (Ie.f & 16384) !== 0;
    if (!s && ($r === null || !$r.has(e))) {
      a = n && (e.f & 512) === 0 && (Ce.f & 512) !== 0;
      var o = Ce.deps;
      if ((Ce.f & 2097152) !== 0)
        e.rv < Tn && (e.rv = Tn, vt === null && o !== null && o[rr] === e ? rr++ : vt === null ? vt = [e] : vt.push(e));
      else {
        i = Ce;
        var l = Ce.edges;
        (l === null || !Gn.call(l, e)) && (Ce.edges = l === null ? [e] : [...l, e]), So(e, Ce);
      }
    }
  }
  if (Xr) {
    var d = Oo(e);
    if (d !== void 0) {
      if (d.e) throw d.v;
      return d.v;
    }
  }
  var u;
  if (n) {
    var c = (
      /** @type {Derived} */
      e
    ), b = (c.f & 32768) === 0;
    if (a && (c.f |= 512), (t & 512) === 0 && !b && Mr === 0) {
      Mr = 1;
      try {
        Ge === null ? ma(c) : u = Ga(c);
      } finally {
        au();
      }
    } else Ge === null ? ma(c) : u = Ga(c);
    if (u !== void 0 && (c.f & 512) === 0 && Ce !== null && !br && (Ce.f & 2097152) !== 0) {
      var T = (Pn ??= /* @__PURE__ */ new Map()).get(c);
      Pn.set(c, T === void 0 || T === u.wv ? u.wv : -1);
    }
    a && !b && (uo(c), Fo(c));
  } else Ge !== null && (u = Ge.get(e));
  if (i !== null && vu(i, e, u === void 0 ? e.wv : u.wv), u !== void 0 && u !== e) {
    if (u.e) throw u.v;
    return u.v;
  }
  if ((e.f & 8388608) !== 0)
    throw e.v;
  return e.v;
}
function vu(e, t, n) {
  var a = ko(e), i = a.deps;
  a.dv !== null && (i === null || !Gn.call(i, t)) && (a.deps = i === null ? [t] : [...i, t], a.dv.push(n));
}
function Fo(e) {
  if (e.f |= 512, e.edges !== null)
    for (const t of e.edges)
      So(t, e), (t.f & 2) !== 0 && (t.f & 512) === 0 && (uo(
        /** @type {Derived} */
        t
      ), Fo(
        /** @type {Derived} */
        t
      ));
}
function Oo(e) {
  var t = e.wv > si ? void 0 : ct?.reverted_values.get(e);
  if ((e.f & 2) === 0) return t;
  var n = (
    /** @type {Derived} */
    e
  ), a = (ct ?? Ka()).derived_cache, i = a.get(n);
  if (i !== void 0) return i;
  var s = t ?? Ge?.get(n), o = s === void 0 ? (n.f & 67108864) !== 0 : s.assigned, l = s === void 0 && !o ? n.dv : null, d = n.deps ?? [], u = o || l !== null, c = l?.length ?? d.length;
  s ??= {
    v: n.v,
    wv: n.wv,
    e: (n.f & 8388608) !== 0,
    assigned: (n.f & 67108864) !== 0
  };
  for (var b = 0; u && b < c; b++) {
    var T = Io(d[b]);
    u = l === null ? T <= s.wv : T === l[b];
  }
  return u ? i = s : (ii(n), i = xo, s.wv < i.wv && !s.e && !i.e && n.equals.call(s, i.v) && (i.wv = s.wv)), a.set(n, i), i;
}
function Io(e) {
  return (Oo(e) ?? Ge?.get(e) ?? e).wv;
}
function oi(e) {
  var t = br;
  try {
    return br = !0, e();
  } finally {
    br = t;
  }
}
function _u(e) {
  if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
    if (sn in e)
      Pi(e);
    else if (!Array.isArray(e))
      for (let t in e) {
        const n = e[t];
        typeof n == "object" && n && sn in n && Pi(n);
      }
  }
}
function Pi(e, t = /* @__PURE__ */ new Set()) {
  if (typeof e == "object" && e !== null && // We don't want to traverse DOM elements
  !(e instanceof EventTarget) && !t.has(e)) {
    t.add(e), e instanceof Date && e.getTime();
    for (let a in e)
      try {
        Pi(e[a], t);
      } catch {
      }
    const n = ri(e);
    if (n !== Object.prototype && n !== Array.prototype && n !== Map.prototype && n !== Set.prototype && n !== Date.prototype) {
      const a = Qs(n);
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
function mi(e) {
  return (Ge?.get(e) ?? e).v;
}
function Cs(e) {
  var t = Xr && e.wv <= si ? ct?.reverted_values.get(e) : void 0;
  return (t ?? Ge?.get(e) ?? e).v;
}
function er(e) {
  if (typeof e != "object" || e === null || sn in e || qs in e)
    return e;
  const t = ri(e);
  if (t !== eo && t !== gl)
    return e;
  var n = /* @__PURE__ */ new Map(), a = Ra(e), i = /* @__PURE__ */ z(0), s = Rn, o = (d) => {
    if (Rn === s)
      return d();
    var u = Ce, c = Rn;
    zr(null), ks(s);
    var b = d();
    return zr(u), ks(c), b;
  };
  a && n.set("length", /* @__PURE__ */ z(
    /** @type {any[]} */
    e.length
  ));
  var l = (d, u) => o(() => {
    var c = u?.writable ? u.value : Lt, b = /* @__PURE__ */ z(c);
    try {
      b.v = er(c);
    } catch {
    }
    return b;
  });
  return new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(d, u, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && Cl(), va(i);
        var b = n.get(u);
        return b === void 0 ? o(() => {
          var T = /* @__PURE__ */ z(c.value);
          return n.set(u, T), T;
        }) : rn(b, c.value, !0), !0;
      },
      deleteProperty(d, u) {
        va(i);
        var c = n.get(u);
        return c === void 0 && u in d && (c = l(u, nn(d, u)), n.set(u, c)), c !== void 0 && (rn(c, Lt), ms(i)), !0;
      },
      get(d, u, c) {
        if (u === sn)
          return e;
        var b = n.get(u), T = u in d;
        if (b === void 0 && (!T || nn(d, u)?.writable) && (b = o(() => {
          var A = er(T ? d[u] : Lt), te = /* @__PURE__ */ z(A);
          return te;
        }), n.set(u, b)), b !== void 0) {
          var O = r(b);
          return O === Lt ? void 0 : O;
        }
        return Reflect.get(d, u, c);
      },
      getOwnPropertyDescriptor(d, u) {
        this.has?.(d, u);
        var c = Reflect.getOwnPropertyDescriptor(d, u), b = n.get(u);
        if (b !== void 0) {
          var T = r(b);
          if (T === Lt)
            return;
          if (c && "value" in c)
            c.value = T;
          else
            return {
              enumerable: !0,
              configurable: !0,
              value: T,
              writable: !0
            };
        }
        return c;
      },
      has(d, u) {
        if (u === sn)
          return !0;
        var c = n.get(u), b = c === void 0 && Reflect.has(d, u);
        if (c !== void 0 || (Ie !== null || Ce !== null) && (!b || nn(d, u)?.writable)) {
          c === void 0 && (c = o(() => {
            var O = b ? er(d[u]) : Lt, A = /* @__PURE__ */ z(O);
            return A;
          }), n.set(u, c));
          var T = r(c);
          return T !== Lt;
        }
        return b;
      },
      set(d, u, c, b) {
        va(i);
        var T = n.get(u), O = u in d;
        if (a && u === "length")
          for (var A = c; A < mi(
            /** @type {Source<number>} */
            T
          ); A += 1) {
            var te = n.get(A + "");
            te === void 0 && A in d && (te = l(A + "", nn(d, A)), n.set(A + "", te)), te !== void 0 && rn(te, Lt);
          }
        var w = nn(d, u);
        if (T === void 0)
          (!O || w?.writable) && (T = l(u, w), rn(T, er(c)), n.set(u, T));
        else {
          O = mi(T) !== Lt;
          var ae = o(() => er(c));
          rn(T, ae);
        }
        if (w?.set && w.set.call(b, c), !O) {
          if (a && typeof u == "string") {
            var H = (
              /** @type {Source<number>} */
              n.get("length")
            ), Z = Number(u);
            Number.isInteger(Z) && Z >= mi(H) && rn(H, Z + 1);
          }
          ms(i);
        }
        return !0;
      },
      ownKeys(d) {
        r(i);
        var u = Reflect.ownKeys(d).filter((T) => {
          var O = n.get(T);
          return O === void 0 || Cs(O) !== Lt;
        });
        for (var [c, b] of n)
          Cs(b) !== Lt && !(c in d) && u.push(c);
        return u;
      },
      setPrototypeOf() {
        Al();
      }
    }
  );
}
function As(e) {
  try {
    if (e !== null && typeof e == "object" && sn in e)
      return e[sn];
  } catch {
  }
  return e;
}
function cs(e, t) {
  return Object.is(As(e), As(t));
}
var Ns, $o = ro, Mo = ro;
function pu() {
  if (Ns === void 0) {
    Ns = window;
    var e = Element.prototype, t = Node.prototype, n = Text.prototype;
    $o = nn(t, "firstChild").get, Mo = nn(t, "nextSibling").get, hs(e) && (e[Si] = void 0, e[js] = null, e[Fi] = void 0, e.__e = void 0), hs(n) && (n[Oi] = void 0);
  }
}
function hu(e) {
  return document.createTextNode(e);
}
function wa() {
  return document.createTextNode("");
}
function Hn() {
  return document.createTextNode("");
}
// @__NO_SIDE_EFFECTS__
function tr(e) {
  return (
    /** @type {TemplateNode | null} */
    $o.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function Br(e) {
  return (
    /** @type {TemplateNode | null} */
    Mo.call(e)
  );
}
function k(e, t) {
  if (!ue)
    return /* @__PURE__ */ tr(e);
  var n = /* @__PURE__ */ tr(ce);
  if (n === null)
    n = /** @type {TemplateNode} */
    Lr(ce, wa());
  else if (t && Pr(n) !== ka) {
    var a = wa();
    return fn(n, a), nr(a), a;
  }
  return t && li(
    /** @type {Text} */
    n
  ), nr(n), n;
}
function Re(e, t = !1) {
  if (!ue) {
    var n = /* @__PURE__ */ tr(e);
    return mu(n) && Cn(n) === "" ? /* @__PURE__ */ Br(n) : n;
  }
  if (t) {
    if (Pr(ce) !== ka) {
      var a = wa();
      return ce && fn(ce, a), nr(a), a;
    }
    li(
      /** @type {Text} */
      ce
    );
  }
  return ce;
}
function R(e, t = !1) {
  if (!ue)
    return /* @__PURE__ */ tr(e);
  var n = k(e, t);
  return m(e), n;
}
function f(e, t = 1, n = !1) {
  let a = ue ? ce : e;
  for (var i; t--; )
    i = a, a = /** @type {TemplateNode} */
    /* @__PURE__ */ Br(a);
  if (!ue)
    return a;
  if (n) {
    if (Pr(a) !== ka) {
      var s = wa();
      return a === null ? i && bu(i, s) : fn(a, s), nr(s), s;
    }
    li(
      /** @type {Text} */
      a
    );
  }
  return nr(a), a;
}
function zo(e) {
  e.textContent = "";
}
function Lo() {
  if (an === null) return !1;
  var e = (
    /** @type {Effect} */
    Ie.f
  );
  return (e & 32768) !== 0;
}
function Bo(e, t, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElement(e)
  );
}
function ya() {
  return document.createDocumentFragment();
}
function gu(e = "") {
  return document.createComment(e);
}
function Po(e, t, n = "") {
  if (t.startsWith("xlink:")) {
    e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
    return;
  }
  return e.setAttribute(t, n);
}
function li(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && Pr(t) === ka; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
function mu(e) {
  return e instanceof Comment;
}
function Pr(e) {
  if (e != null)
    return e.nodeType;
}
function vs(e) {
  return e.nodeName;
}
function _s(e) {
  return (
    /** @type {TemplateNode | null} */
    e.lastChild
  );
}
function Vo(e) {
  return (
    /** @type {TemplateNode | null} */
    e.parentNode
  );
}
function Lr(e, t) {
  return e.appendChild(t);
}
function fn(e, t) {
  e.before(t);
}
function bu(e, t) {
  e.after(t);
}
function ps(e) {
  e.remove();
}
function Eu(e, t) {
  return (
    /** @type {ChildNode} */
    e.removeChild(t)
  );
}
function xu(e, t) {
  e.nodeValue = t;
}
function Cn(e) {
  return e.nodeValue;
}
function ui(e, t) {
  return e.getAttribute(t);
}
function di(e, t) {
  e.removeAttribute(t);
}
function Vi(e, t) {
  return e.hasAttribute(t);
}
function wu(e, t) {
  e.innerHTML = t;
}
function Yo(e, t) {
  return document.importNode(e, t);
}
function Uo(e, t, n, a) {
  e.addEventListener(t, n, a);
}
function yu(e, t, n, a) {
  e.removeEventListener(t, n, a);
}
function ku(e, t, n, a) {
  e.style.setProperty(t, n, a);
}
function Tu(e, t) {
  e.style.removeProperty(t);
}
function Ru(e, t) {
  e.style.cssText = t;
}
function Cu(e, t, n) {
  e.classList.toggle(t, n);
}
pu();
const Au = "5";
typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(Au);
const Nu = ':host{display:block}.bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.bar.start{justify-content:flex-start;gap:8px}.tabs{display:flex;gap:6px;flex-wrap:wrap}.tab{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid transparent;background:transparent;color:var(--nx-muted, #697584);font:inherit;cursor:pointer}.tab:hover{color:var(--nx-ink, #18222e)}.tab.active{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);font-weight:600}.panel{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px}h2,h3{margin:0 0 10px;font-size:1.05rem}.detail-title{font-size:1.2rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:14px}.card{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);display:flex;flex-direction:column;gap:2px;color:var(--nx-muted, #697584)}.num{font-size:1.8rem;font-weight:700;color:var(--nx-ink, #18222e)}.kv{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:6px 18px;margin:0}.kv dt{color:var(--nx-muted, #697584)}.kv dd{margin:0;overflow-wrap:anywhere}.mono{font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.9em}.muted{color:var(--nx-muted, #697584)}.small{font-size:.85em;margin:8px 0 0}.list{margin:0;padding-left:18px}.badge{display:inline-block;padding:2px 10px;border-radius:99px;font-size:.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e)}.badge.ok{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854)}.badge.warn{background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117)}.badge.bad{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e)}.meters{display:grid;gap:14px;margin-bottom:14px}.meter{height:10px;border-radius:99px;background:var(--nx-line, #e2e7ec);overflow:hidden;margin-top:4px}.meter span{display:block;height:100%;background:var(--nx-accent, #286854)}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top}th{color:var(--nx-muted, #697584);font-weight:600;font-size:.85rem}.link{display:inline-flex;align-items:flex-start;background:none;border:0;padding:0;min-height:44px;font:inherit;font-weight:600;color:var(--nx-accent, #286854);cursor:pointer;text-align:left}.link:hover{text-decoration:underline}.alert{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px}.alert p{margin:0 0 8px}.btn{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer}.btn:hover{border-color:var(--nx-accent, #286854)}.btn:focus-visible,.tab:focus-visible,.link:focus-visible,select:focus-visible,.log:focus-visible{outline:2px solid var(--nx-accent, #286854);outline-offset:2px}.tail{display:flex;align-items:center;gap:8px;color:var(--nx-muted, #697584)}select{min-height:36px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;padding:0 8px}.log{margin:10px 0 0;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--nx-bg, #f5f6f8);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius-sm, 8px);padding:12px;font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.85rem}.app-row{overflow-wrap:anywhere}.app-row .link{align-items:center;font-size:1.04rem;overflow-wrap:anywhere}.identity,.controls,.symbol,.launch{display:flex;align-items:center;gap:10px}.identity,.identity>div{min-width:0}.controls{flex-wrap:wrap;margin-top:12px}.symbol{width:44px;height:44px;flex-shrink:0;justify-content:center;color:var(--nx-accent);background:var(--nx-soft);border-radius:var(--nx-radius-sm,8px)}.launch{text-decoration:none;color:var(--nx-accent);font-weight:600;box-sizing:border-box}.danger{color:var(--nx-red,#b3261e)}.confirm{padding:14px;margin-top:12px;background:var(--nx-bg);border-radius:var(--nx-radius-sm,8px)}.confirm input{display:block;margin-top:6px;max-width:100%;width:28em;box-sizing:border-box;padding:10px;border:1px solid var(--nx-line);border-radius:8px;font:inherit;color:inherit;background:var(--nx-panel)}button:disabled{opacity:.55;cursor:default}.check-row{border-top:1px solid var(--nx-line);margin-top:12px;padding-top:12px;overflow-wrap:anywhere}.check-row .controls,.controls .small{margin-top:0}.tabs{position:relative}.submenu{position:absolute;top:calc(100% + 4px);left:0;z-index:5;display:grid;min-width:205px;background:var(--nx-panel);border:1px solid var(--nx-line);border-radius:12px;padding:6px;box-shadow:0 10px 24px #13263c1a}.submenu button{text-align:left}.submenu button:hover,.picks button[aria-pressed=true]{background:var(--nx-soft);color:var(--nx-accent)}.toolbar,.groupbar,.tools,.foot,.tagline,.picks,.summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.toolbar input{flex:1 1 230px}.toolbar select{min-height:44px;max-width:100%}input{box-sizing:border-box;font:inherit;color:inherit;min-width:0;max-width:100%;border:1px solid var(--nx-line);border-radius:8px;background:var(--nx-panel);padding:10px 12px;min-height:44px}.summary{font-size:.84rem;margin:12px 0 16px}.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,302px),1fr));gap:14px;align-items:start}.tile{display:flex;flex-direction:column;gap:12px;margin:0;padding:16px 16px 4px;min-width:0}.tile .row{flex-wrap:nowrap;align-items:flex-start}.tile .link{min-height:24px;color:inherit;max-width:100%}.tile .symbol{font-size:1.55rem}.tile .badge{flex-shrink:0}.subtitle{font-size:.83rem;margin-top:3px}.foot{min-height:26px;font-size:.86rem;justify-content:space-between}.foot:empty{display:none}.foot .small{margin:0;font-size:inherit}.groupbar{margin:22px 0 10px;font-size:1rem}.groupbar:after{content:"";height:1px;background:var(--nx-line);flex:1;order:1}.groupbar .plain{order:2}.groupname,.plain,.tagline button{background:none;color:inherit;border:none;cursor:pointer;font:inherit;padding:0;overflow-wrap:anywhere}.groupname{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-weight:650;min-height:38px;min-width:0}.groupname:disabled{opacity:1}.tools{border-top:1px solid var(--nx-line);justify-content:space-between;gap:4px}.plain,.tagline button{font-size:.82rem;color:var(--nx-muted);min-height:38px}.plain:hover,.tagline button:hover,.tagline button[aria-pressed=true]{color:var(--nx-accent);text-decoration:underline}.tagline button{min-height:24px;background:var(--nx-bg);border-radius:6px;padding:2px 7px;max-width:100%}button.badge{cursor:pointer;border:none;min-height:26px}.extra{line-height:1.6;font-size:.9rem}.tile .controls{margin:0 0 12px;gap:6px}.tile .btn{font-size:.87rem;padding:0 10px}dialog{background:var(--nx-panel);color:var(--nx-ink);padding:22px;border:1px solid var(--nx-line);border-radius:16px;box-sizing:border-box;width:min(480px,94vw);max-height:90dvh;overflow:auto;overflow-wrap:anywhere}dialog::backdrop{background:#12233573}dialog label{display:grid;gap:6px;margin-top:14px;font-weight:550}dialog input,dialog select{font-weight:400;width:100%}.picks{margin-top:8px;gap:6px}.picks .btn{min-height:36px;padding:0 9px;font-size:.93rem}.primary{color:var(--nx-panel);background:var(--nx-accent)}@media(max-width:600px){.toolbar input{flex-basis:100%}.toolbar>*{flex:auto}.bar .btn,.tab,.toolbar .btn{padding:0 10px;font-size:.9rem}.plain{min-height:44px}.kv{grid-template-columns:1fr}.groupname{gap:6px}.tile{padding:12px 12px 2px}}dialog fieldset{margin:16px 0 0;padding:8px 12px;border:1px solid var(--nx-line);border-radius:8px;min-width:0}.members{max-height:24vh;overflow:auto}.members label{display:flex;align-items:center;margin:0;font-weight:400;cursor:pointer;min-height:36px}.members input{width:18px;height:18px;min-height:18px;flex-shrink:0;accent-color:var(--nx-accent)}.preferences,.modes,.markers,.usage,.pins,.sortline,.mini{display:flex;align-items:center}.preferences,.pins,.usage{flex-wrap:wrap;gap:10px}.preferences{justify-content:space-between;padding:10px}.modes{gap:2px;background:var(--nx-bg);border-radius:10px;padding:3px;flex-wrap:wrap}.modes .tab{padding:0 12px;min-height:36px;font-size:.88rem}.modes [aria-pressed=true],.toolbar [aria-pressed=true]{color:var(--nx-accent);background:var(--nx-soft);font-weight:600}.markers{flex:none;gap:1px}.markers .badge{margin-left:5px}.mini,.grip{color:var(--nx-muted);background:none;border:0;border-radius:6px;cursor:pointer;font:inherit;min-height:30px}.mini{justify-content:center;min-width:28px;padding:0 4px;font-size:1.15rem}.mini:hover,.mini[aria-pressed=true],.grip:hover{background:var(--nx-soft);color:var(--nx-accent)}.star[aria-pressed=true]{color:var(--nx-amber);background:var(--nx-amberbg)}.pins{font-size:.87rem;margin:14px 0}.pins .btn{min-height:36px;max-width:100%;overflow-wrap:anywhere;padding:0 12px}.pins span{color:var(--nx-muted);font-size:.72rem}.pins .online{color:var(--nx-accent)}.grip{cursor:grab;font-size:.88rem}.sortline{border-bottom:1px dashed var(--nx-line);padding-bottom:5px;gap:6px}.sortline .grip{margin-right:auto}.sorting .groupbar{border:1px dashed var(--nx-line);border-radius:10px;padding:6px}.sorting .target{outline:2px solid var(--nx-accent);background:var(--nx-soft)}.symbol img{width:36px;height:36px;object-fit:contain}.groupname img{vertical-align:middle}.usage{font-size:.8rem;color:var(--nx-muted);font-variant-numeric:tabular-nums;gap:5px 12px}.usage b{font-weight:550;color:var(--nx-ink)}.tile .identity{flex:1}.tile .subtitle,.tile .identity .link{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tile .identity>div{flex:1}.tiles{grid-template-columns:repeat(auto-fill,minmax(min(100%,345px),1fr))}.compact .tiles,.listing .tiles{grid-template-columns:minmax(0,1fr);gap:6px}.listing .tile,.compact .tile{display:grid;grid-template-columns:minmax(310px,1.3fr) minmax(110px,.7fr) minmax(240px,1fr);align-items:center;padding:12px 16px;gap:6px 16px}.listing .tile>.row,.compact .tile>.row{grid-column:1;grid-row:1;align-items:center}:is(.listing,.compact) .foot{grid-column:2;grid-row:1;justify-content:flex-start}:is(.listing,.compact) .tools{grid-column:3;grid-row:1;justify-content:flex-end;gap:12px;border:0}:is(.listing,.compact) .tile>:is(.controls,.confirm,.extra,.sortline){grid-column:1/-1}:is(.listing,.compact) .usage{grid-column:2/-1}.listing .tagline{grid-column:1}.compact .tile{padding:5px 12px;border-radius:9px}.compact .tile .symbol{width:30px;height:30px;font-size:1.15rem}.compact .tile .symbol img,.compact .tile .symbol svg{width:22px;height:22px}.compact .tile .subtitle,.compact .tagline{display:none}.compact .tile .link{font-size:.92rem}.compact .tile .plain{min-height:30px}.compact .tiles{gap:3px}@media(max-width:1080px){:is(.listing,.compact) .tile{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}:is(.listing,.compact) .tools{grid-column:2;grid-row:1}:is(.listing,.compact) .foot{grid-column:1;grid-row:auto}:is(.listing,.compact) .usage{grid-column:2}.listing .tagline{grid-column:1/-1}}@media(max-width:880px){:is(.listing,.compact) .tile{display:flex;align-items:stretch}:is(.listing,.compact) .tools{justify-content:space-between;gap:4px}.compact .tools .plain{min-height:34px}}@media(max-width:480px){.modes .tab{padding:0 9px}.tile .symbol{width:32px;height:32px;font-size:1.25rem}.tile .symbol img{width:28px;height:28px}.tile .row,.tile .identity{gap:6px}.tile .badge{font-size:.74rem;padding:3px 6px}.markers .badge{margin-left:2px}.tile .identity .link{white-space:normal;text-overflow:clip}}.toolbar{margin-bottom:10px}.fold{margin-top:5px}.fold+div .groupbar:first-child{margin-top:4px}@media(max-width:880px){.compact .tile{display:grid;grid-template-columns:1fr auto;gap:3px 8px;padding:8px 10px}.compact .tile>.row,.compact .usage,.compact .tools.opened{grid-column:1/-1}.compact .tools:not(.opened) .plain:not(:last-child){display:none}.compact .tools:not(.opened){grid-row:3;grid-column:2}.compact .foot{grid-row:3}.compact .tools.opened{grid-row:auto}.compact .usage{font-size:.77rem}}';
let ia = null;
function Du(e) {
  e && (ia || (ia = new CSSStyleSheet(), ia.replaceSync(Nu)), e.adoptedStyleSheets.includes(ia) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, ia]));
}
function Su(e) {
  return class extends e {
    constructor() {
      super(), Du(this.$$shadowRoot ?? this.shadowRoot);
    }
  };
}
const Fu = ["touchstart", "touchmove"];
function Ou(e) {
  return Fu.includes(e);
}
const da = /* @__PURE__ */ Symbol("events"), za = /* @__PURE__ */ Symbol("propagation stopped at"), Ho = /* @__PURE__ */ new Set(), Yi = /* @__PURE__ */ new Set();
function Iu(e, t, n, a = {}) {
  function i(...s) {
    var o = (
      /** @type {Event} */
      s[0]
    );
    if (a.capture || Ui.call(t, o), a.capture || o[za] !== t)
      return Eo(() => n?.call(this, o));
  }
  return Uo(t, e, i, a), i;
}
function wn(e, t, n, a, i) {
  var s = { capture: a, passive: i }, o = Iu(e, t, n, s);
  // if there's a renderer we will never add to body, window or document.
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && ts(() => {
    yu(t, e, o, s);
  });
}
function V(e, t, n) {
  (t[da] ??= {})[e] = n;
}
function Go(e) {
  for (var t = 0; t < e.length; t++)
    Ho.add(e[t]);
  for (var n of Yi)
    n(e);
}
const $a = /* @__PURE__ */ new Map();
function $u(e) {
  var t = /* @__PURE__ */ new Set(), n = (a) => {
    for (var i = 0; i < a.length; i++) {
      var s = a[i];
      if (!t.has(s)) {
        t.add(s);
        var o = Ou(s);
        for (const u of [e, document]) {
          var l = $a.get(u);
          l === void 0 && (l = /* @__PURE__ */ new Map(), $a.set(u, l));
          var d = l.get(s);
          d === void 0 ? (u.addEventListener(s, Ui, { passive: o }), l.set(s, 1)) : l.set(s, d + 1);
        }
      }
    }
  };
  return n(ti(Ho)), Yi.add(n), () => {
    for (var a of t)
      for (const o of [e, document]) {
        var i = (
          /** @type {Map<string, number>} */
          $a.get(o)
        ), s = (
          /** @type {number} */
          i.get(a)
        );
        --s == 0 ? (o.removeEventListener(a, Ui), i.delete(a), i.size === 0 && $a.delete(o)) : i.set(a, s);
      }
    Yi.delete(n);
  };
}
let bi = null, Ei = !1;
function Ui(e) {
  var t = this, n = e.cancelBubble;
  if (!(n && e[za] === t)) {
    n || delete e[za];
    var a = (
      /** @type {Node} */
      t.ownerDocument
    ), i = e.type, s = e.composedPath?.() || [], o = (
      /** @type {null | Element} */
      s[0] || e.target
    );
    bi = e, Ei || (Ei = !0, setTimeout(() => {
      Ei = !1, bi = null;
    }));
    var l = 0, d = bi === e && e[da];
    if (d) {
      var u = s.indexOf(d);
      if (u !== -1 && (t === document || t === /** @type {any} */
      window)) {
        e[da] = t;
        return;
      }
      var c = s.indexOf(t);
      if (c === -1)
        return;
      u <= c && (l = u);
    }
    if (o = /** @type {Element} */
    s[l] || e.target, o !== t) {
      ga(e, "currentTarget", {
        configurable: !0,
        get() {
          return o || a;
        }
      });
      var b = Ce, T = Ie;
      zr(null), dn(null);
      try {
        for (var O, A = []; o !== null && o !== t; ) {
          try {
            var te = o[da]?.[i];
            te != null && (!/** @type {any} */
            o.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e.target === o) && te.call(o, e);
          } catch (w) {
            O ? A.push(w) : O = w;
          }
          if (e.cancelBubble) {
            n || (e[za] = t);
            break;
          }
          l++, o = l < s.length ? (
            /** @type {Element} */
            s[l]
          ) : null;
        }
        if (O) {
          for (let w of A)
            queueMicrotask(() => {
              throw w;
            });
          throw O;
        }
      } finally {
        o = null, e[da] = t, delete e.currentTarget, zr(b), dn(T);
      }
    }
  }
}
const Mu = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function zu(e) {
  return (
    /** @type {string} */
    Mu?.createHTML(e) ?? e
  );
}
function qo(e) {
  var t = Bo("template");
  return wu(t, zu(e.replaceAll("<!>", "<!---->"))), t.content;
}
function Er(e, t) {
  var n = (
    /** @type {Effect} */
    Ie
  );
  n.nodes === null && (n.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function h(e, t) {
  var n = (t & Ws) !== 0, a, i = !e.startsWith("<!>");
  return () => {
    if (ue)
      return Er(ce, null), ce;
    a === void 0 && (a = qo(i ? e : "<!>" + e), n || (a = /** @type {TemplateNode} */
    /* @__PURE__ */ tr(a)));
    var s = (
      /** @type {TemplateNode} */
      Yo(a, !0)
    );
    if (n) {
      var o = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ tr(s)
      ), l = (
        /** @type {TemplateNode} */
        _s(s)
      );
      Er(o, l);
    } else
      Er(s, s);
    return s;
  };
}
// @__NO_SIDE_EFFECTS__
function Lu(e, t, n = "svg") {
  var a = !e.startsWith("<!>"), i = (t & Ws) !== 0, s = `<${n}>${a ? e : "<!>" + e}</${n}>`, o;
  return () => {
    if (ue)
      return Er(ce, null), ce;
    if (!o) {
      var l = (
        /** @type {DocumentFragment} */
        qo(s)
      ), d = (
        /** @type {Element} */
        /* @__PURE__ */ tr(l)
      );
      if (i)
        for (o = ya(); /* @__PURE__ */ tr(d); )
          Lr(
            o,
            /** @type {TemplateNode} */
            /* @__PURE__ */ tr(d)
          );
      else
        o = /** @type {Element} */
        /* @__PURE__ */ tr(d);
    }
    var u = (
      /** @type {TemplateNode} */
      Yo(o, !0)
    );
    if (i) {
      var c = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ tr(u)
      ), b = (
        /** @type {TemplateNode} */
        _s(u)
      );
      Er(c, b);
    } else
      Er(u, u);
    return u;
  };
}
// @__NO_SIDE_EFFECTS__
function Vr(e, t) {
  return /* @__PURE__ */ Lu(e, t, "svg");
}
function en(e = "") {
  if (!ue) {
    var t = hu(e + "");
    return Er(t, t), t;
  }
  var n = ce;
  return Pr(n) !== ka ? (fn(n, n = wa()), nr(n)) : li(
    /** @type {Text} */
    n
  ), Er(n, n), n;
}
function sa() {
  if (ue)
    return Er(ce, null), ce;
  var e = ya(), t = gu(""), n = Hn();
  return Lr(e, t), Lr(e, n), Er(t, n), e;
}
function v(e, t) {
  if (ue) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      Ie
    );
    ((n.f & 32768) === 0 || n.nodes.end === null) && (n.nodes.end = ce), ei();
    return;
  }
  e !== null && fn(
    e,
    /** @type {Node} */
    t
  );
}
var Bu = 589824;
class Pu {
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
  #r = ue ? ce : null;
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
        Ie
      );
      o.b = this, o.f |= 128, a(s);
    }, this.parent = /** @type {Effect} */
    Ie.b, this.transform_error = i ?? this.parent?.transform_error ?? ((s) => s), this.#i = ns(() => {
      if (ue) {
        const s = Wi(
          /** @type {TemplateNode} */
          this.#r
        );
        if (ei(), s.startsWith(Ii)) {
          const l = JSON.parse(s.slice(Ii.length));
          this.#f(l);
        } else
          this.#v();
      } else
        this.#h();
    }, Bu), ue && (this.#e = ce);
  }
  #v() {
    var t = ue;
    try {
      this.#s = ln(() => this.#a(this.#e));
    } catch (n) {
      t && Ir(!0), this.error(n);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #f(t) {
    const n = this.#t.failed, { reset: a, invoke_onerror: i } = this.#p(t);
    Yn(i), n && (this.#o = ln(() => {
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
          pl();
          return;
        }
        n = !0, a && Dl(), this.#o !== null && Un(this.#o, () => {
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
          ni(o, this.#i && this.#i.parent);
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
      this.local_pending_count = 0, this.#s = ln(() => {
        this.#a(this.#e);
      });
      const a = Zi ? this.#t.pending : void 0;
      var t = xr.ensure(), n;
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
    var n = Ie, a = Ce, i = Ut;
    dn(this.#i), zr(this.#i), Ha(this.#i.ctx);
    try {
      return xr.ensure(), t();
    } finally {
      dn(n), zr(a), Ha(i);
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
    this.is_pending = !1, this.#n && Un(this.#n, () => {
      this.#n = null;
    }), this.#u && (fn(this.#e, this.#u), this.#u = null);
  }
  /**
   * @param {Effect[]} queue
   */
  queue_effects(t) {
    for (const n of this.#d)
      Yt(n, 2048), t.push(n);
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
function x(e, t) {
  var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
  n !== /** @type {any} */
  (e[Oi] ??= Cn(e)) && (e[Oi] = n, xu(e, `${n}`));
}
function jo(e, t) {
  return Ko(e, t);
}
function Vu(e, t) {
  t.intro = t.intro ?? !1;
  const n = t.target, a = ue, i = ce;
  try {
    for (var s = /* @__PURE__ */ tr(n); s && (Pr(s) !== Ta || Cn(s) !== Zs); )
      s = /* @__PURE__ */ Br(s);
    if (!s)
      throw un;
    Ir(!0), nr(
      /** @type {Comment} */
      s
    );
    const o = Ko(e, { ...t, anchor: s });
    return Ir(!1), /**  @type {Exports} */
    o;
  } catch (o) {
    if (o instanceof Error && o.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw o;
    return o !== un && console.warn("Failed to hydrate: ", o), t.recover === !1 && Rl(), zo(n), Ir(!1), jo(e, t);
  } finally {
    Ir(a), nr(i);
  }
}
function Ko(e, t) {
  return Yu(e, t);
}
function Yu(e, { target: t, anchor: n, props: a = {}, events: i, context: s, intro: o = !0, transformError: l, renderer: d }) {
  var u = void 0, c = eu(() => {
    var b = n ?? /** @type {Text} */
    Lr(
      /** @type {Node} */
      t,
      Hn()
    );
    new Pu(
      /** @type {TemplateNode} */
      b,
      {
        pending: () => {
        }
      },
      (O) => {
        Xi({});
        var A = (
          /** @type {ComponentContext} */
          Ut
        );
        if (s && (A.c = s), i && (a.$$events = i), ue && Er(
          /** @type {TemplateNode} */
          O,
          null
        ), u = e(O, a) || es(), ue && (Ie.nodes.end = ce, ce === null || Pr(ce) !== Ta || Cn(ce) !== Ki))
          throw Qa(), un;
        Qi();
      },
      l
    );
    var T = d ? null : $u(
      /** @type {EventTarget} */
      t
    );
    return () => {
      if (T?.(), b !== n) {
        var O = Vo(
          /** @type {Node} */
          b
        );
        O && Eu(
          O,
          /** @type {ChildNode} */
          b
        );
      }
    };
  });
  return Hi.set(u, c), u;
}
let Hi = /* @__PURE__ */ new WeakMap();
function Uu(e, t) {
  const n = Hi.get(e);
  return n ? (Hi.delete(e), n(t)) : Promise.resolve();
}
class Hu {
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
    this.anchor = t, this.#i = n, this.#s = lo;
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
        Za(a), this.#a.delete(n);
      else {
        var i = this.#t.get(n);
        i && (Za(i.effect), this.#r.set(n, i.effect), this.#t.delete(n), ps(
          /** @type {ChildNode} */
          _s(i.fragment)
        ), fn(this.anchor, i.fragment), a = i.effect, a.f &= -33554433);
      }
      this.#o(t);
      for (const [s, o] of this.#r) {
        if (s === n || this.#a.has(s)) continue;
        const l = () => {
          if (Array.from(this.#e.values()).includes(s)) {
            var u = ya();
            mo(o, u), Lr(u, Hn()), this.#t.set(s, { effect: o, fragment: u });
          } else
            fr(o);
          this.#a.delete(s), this.#r.delete(s);
        };
        this.#i || !a ? (this.#a.add(s), Un(o, l, !1)) : l();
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
      n.includes(a) || (fr(i.effect), this.#t.delete(a));
  };
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, n) {
    var a = (
      /** @type {Batch} */
      He
    ), i = Lo();
    if (n && !this.#r.has(t) && !this.#t.has(t))
      if (i) {
        var s = ya(), o = Hn();
        Lr(s, o);
        var l = ln(() => n(o));
        l.f |= 33554432, a.unskip_new_effect(l), this.#t.set(t, { effect: l, fragment: s });
      } else
        this.#r.set(
          t,
          ln(() => n(this.anchor))
        );
    if (this.#e.set(a, t), i) {
      for (const [u, c] of this.#r)
        u === t ? a.unskip_effect(c) : a.skip_effect(c);
      for (const [u, c] of this.#t)
        u === t ? a.unskip_effect(c.effect) : a.skip_effect(c.effect);
      a.oncommit(this.#n), a.ondiscard(this.#o);
    } else if (ue && (this.anchor = ce), this.#n(a), a !== null && a.has_skipped_branches) {
      var d = this.#r.get(t);
      d !== void 0 && a.unskip_effect(d);
    }
  }
}
function N(e, t, n = !1) {
  var a;
  ue && (a = ce, ei());
  var i = new Hu(e), s = n ? 65536 : 0;
  function o(l, d) {
    if (ue) {
      var u = Wi(
        /** @type {TemplateNode} */
        a
      );
      if (l !== parseInt(u.substring(1))) {
        var c = $i();
        nr(c), i.anchor = c, Ir(!1), i.ensure(l, d), Ir(!0);
        return;
      }
    }
    i.ensure(l, d);
  }
  ns(() => {
    var l = !1;
    t((d, u = 0) => {
      l = !0, o(u, d);
    }), l || o(-1, null);
  }, s);
}
const Ds = [...` 	
\r\f \v\uFEFF`];
function Gu(e, t, n) {
  var a = e == null ? "" : "" + e;
  if (t && (a = a ? a + " " + t : t), n) {
    for (var i of Object.keys(n))
      if (n[i])
        a = a ? a + " " + i : i;
      else if (a.length)
        for (var s = i.length, o = 0; (o = a.indexOf(i, o)) >= 0; ) {
          var l = o + s;
          (o === 0 || Ds.includes(a[o - 1])) && (l === a.length || Ds.includes(a[l])) ? a = (o === 0 ? "" : a.substring(0, o)) + a.substring(l + 1) : o = l;
        }
  }
  return a === "" ? null : a;
}
function Ss(e, t = !1) {
  var n = t ? " !important;" : ";", a = "";
  for (var i of Object.keys(e)) {
    var s = e[i];
    s != null && s !== "" && (a += " " + i + ": " + s + n);
  }
  return a;
}
function qu(e, t) {
  if (t) {
    var n = "", a, i;
    return Array.isArray(t) ? (a = t[0], i = t[1]) : a = t, a && (n += Ss(a)), i && (n += Ss(i, !0)), n = n.trim(), n === "" ? null : n;
  }
  return String(e);
}
function Tt(e, t) {
  return t;
}
function ju(e, t, n) {
  for (var a = [], i = t.length, s, o = 0; o < i; o++) {
    let c = t[o];
    Un(
      c,
      () => {
        if (s) {
          if (s.pending.delete(c), s.done.add(c), s.pending.size === 0) {
            var b = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            Gi(e, ti(s.done)), b.delete(s), b.size === 0 && (e.outrogroups = null);
          }
        } else
          a.push(c);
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
      ), u = (
        /** @type {Element} */
        Vo(d)
      );
      zo(u), Lr(u, d), e.items.clear();
    }
    Gi(e, t, !l);
  } else {
    s = {
      pending: new Set(t),
      done: new Set(a)
    };
    for (const c of a)
      s.pending.delete(c);
    (e.outrogroups ??= /* @__PURE__ */ new Set()).add(s);
  }
}
function Wo(e) {
  var t = /* @__PURE__ */ new Set();
  for (const n of e.pending.values())
    for (const a of n)
      t.add(
        /** @type {EachItem} */
        e.items.get(a).e
      );
  return t;
}
function Gi(e, t, n = !0) {
  for (var a = e.pending.size > 0 ? Wo(e) : void 0, i = 0; i < t.length; i++) {
    var s = t[i];
    if (a?.has(s)) {
      s.f |= 33554432;
      const o = ya();
      mo(s, o), s !== e.effect.last && (gr(e, s.prev, s.next), gr(e, e.effect.last, s), gr(e, s, null));
    } else
      fr(t[i], n);
  }
}
function Ku(e, t) {
  if (e.outrogroups !== null) {
    for (const n of e.outrogroups)
      if (n.pending.has(t) || n.done.has(t)) return !0;
  }
  return !1;
}
var Fs = /* @__PURE__ */ new WeakMap(), Os = {};
function Is() {
  var e = Fs.get(Os);
  if (e) return e;
  var t = Hn();
  return Fs.set(Os, t), t;
}
function Xe(e, t, n, a, i, s = null) {
  var o = e, l = /* @__PURE__ */ new Map(), d = (t & Ks) !== 0;
  if (d) {
    var u = (
      /** @type {Element} */
      e
    );
    o = ue ? nr(/* @__PURE__ */ tr(u)) : (
      /** @type {Text} */
      Lr(u, Hn())
    );
  }
  ue && ei();
  var c = null, b = /* @__PURE__ */ Ll(() => {
    var Z = n();
    return (
      /** @type {V[]} */
      Ra(Z) ? Z : Z == null ? [] : ti(Z)
    );
  }), T = /* @__PURE__ */ new Map(), O = !0;
  function A(Z) {
    if ((H.effect.f & 16384) === 0) {
      H.pending.delete(Z);
      var j = r(b);
      H.fallback = c, Wu(H, j, o, t, a), c !== null && (j.length === 0 ? (c.f & 33554432) === 0 ? Za(c) : (c.f ^= 33554432, fa(c, null, o)) : Un(c, () => {
        c = null;
      })), w();
    }
  }
  function te(Z) {
    H.pending.delete(Z), (H.effect.f & 16384) === 0 && w();
  }
  function w() {
    for (var Z, j = H.effect.last; j !== null; ) {
      var We = j.prev;
      if ((j.f & 32) !== 0 && j !== c) {
        if ((j.f & 33554432) === 0) break;
        Z ??= Wo(H), !Z.has(j) && !Ku(H, j) && fr(j);
      }
      j = We;
    }
  }
  var ae = ns(() => {
    var Z = (
      /** @type {V[]} */
      r(b)
    ), j = Z.length;
    let We = !1;
    if (ue) {
      var Be = Wi(o) === Js;
      Be !== (j === 0) && (o = $i(), nr(o), Ir(!1), We = !0);
    }
    for (var Je = /* @__PURE__ */ new Set(), ve = (
      /** @type {Batch} */
      He
    ), Rt = Lo(), gt = 0; gt < j; gt += 1) {
      ue && Pr(ce) === Ta && Cn(ce) === Ki && (o = /** @type {Comment} */
      ce, We = !0, Ir(!1));
      var at = Z[gt], ar = a(at, gt), ot = O ? null : l.get(ar);
      ot ? (ot.v && ja(ot.v, at), ot.i && ja(ot.i, gt), Rt && ve.unskip_effect(ot.e)) : (ot = Zu(
        l,
        O ? o : Is(),
        at,
        ar,
        gt,
        i,
        t,
        n
      ), O || (ot.e.f |= 33554432, Rt && ve.unskip_new_effect(ot.e)), l.set(ar, ot)), Je.add(ar);
    }
    if (j === 0 && s && !c && (O ? c = ln(() => s(o)) : (c = ln(() => s(Is())), c.f |= 33554432, Rt && ve.unskip_new_effect(c))), Rt && c !== null && (j === 0 ? ve.unskip_effect(c) : ve.skip_effect(c)), j > Je.size && xl(), ue && j > 0 && nr($i()), !O) {
      if (T.set(ve, Je), Rt) {
        for (const [cr, Yr] of l)
          Je.has(cr) || ve.skip_effect(Yr.e);
        ve.oncommit(A), ve.ondiscard(te);
      } else if (A(ve), ve !== null && ve.has_skipped_branches) {
        for (const cr of Je) {
          var Ht = l.get(cr);
          Ht !== void 0 && ve.unskip_effect(Ht.e);
        }
        j === 0 && c !== null && ve.unskip_effect(c);
      }
    }
    We && Ir(!0), r(b);
  }), H = { effect: ae, flags: t, items: l, pending: T, outrogroups: null, fallback: c };
  O = !1, ue && (o = ce);
}
function oa(e) {
  for (; e !== null && (e.f & 32) === 0; )
    e = e.next;
  return e;
}
function Wu(e, t, n, a, i) {
  var s = (a & dl) !== 0, o = t.length, l = e.items, d = oa(e.effect.first), u, c = null, b, T = [], O = [], A, te, w, ae;
  if (s)
    for (ae = 0; ae < o; ae += 1)
      A = t[ae], te = i(A, ae), w = /** @type {EachItem} */
      l.get(te).e, (w.f & 33554432) === 0 && (w.nodes?.a?.measure(), (b ??= /* @__PURE__ */ new Set()).add(w));
  for (ae = 0; ae < o; ae += 1) {
    if (A = t[ae], te = i(A, ae), w = /** @type {EachItem} */
    l.get(te).e, e.outrogroups !== null)
      for (const at of e.outrogroups)
        at.pending.delete(w), at.done.delete(w);
    if ((w.f & 8192) !== 0 && (Za(w), s && (w.nodes?.a?.unfix(), (b ??= /* @__PURE__ */ new Set()).delete(w))), (w.f & 33554432) !== 0)
      if (w.f ^= 33554432, w === d)
        fa(w, null, n);
      else {
        var H = c ? c.next : d;
        w === e.effect.last && (e.effect.last = w.prev), w.prev && (w.prev.next = w.next), w.next && (w.next.prev = w.prev), gr(e, c, w), gr(e, w, H), fa(w, H, n), c = w, T = [], O = [], d = oa(c.next);
        continue;
      }
    if (w !== d) {
      if (u !== void 0 && u.has(w)) {
        if (T.length < O.length) {
          var Z = O[0], j;
          c = Z.prev;
          var We = T[0], Be = T[T.length - 1];
          for (j = 0; j < T.length; j += 1)
            fa(T[j], Z, n);
          for (j = 0; j < O.length; j += 1)
            u.delete(O[j]);
          gr(e, We.prev, Be.next), gr(e, c, We), gr(e, Be, Z), d = Z, c = Be, ae -= 1, T = [], O = [];
        } else
          u.delete(w), fa(w, d, n), gr(e, w.prev, w.next), gr(e, w, c === null ? e.effect.first : c.next), gr(e, c, w), c = w;
        continue;
      }
      for (T = [], O = []; d !== null && d !== w; )
        (u ??= /* @__PURE__ */ new Set()).add(d), O.push(d), d = oa(d.next);
      if (d === null)
        continue;
    }
    (w.f & 33554432) === 0 && T.push(w), c = w, d = oa(w.next);
  }
  if (e.outrogroups !== null) {
    for (const at of e.outrogroups)
      at.pending.size === 0 && (Gi(e, ti(at.done)), e.outrogroups?.delete(at));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (d !== null || u !== void 0) {
    var Je = [];
    if (u !== void 0)
      for (w of u)
        (w.f & 8192) === 0 && Je.push(w);
    for (; d !== null; )
      (d.f & 8192) === 0 && d !== e.fallback && Je.push(d), d = oa(d.next);
    var ve = Je.length;
    if (ve > 0) {
      var Rt = (a & Ks) !== 0 && o === 0 ? n : null;
      if (s) {
        for (ae = 0; ae < ve; ae += 1) {
          var gt = Je[ae].nodes?.a;
          gt?.measure(), gt?.capture_size();
        }
        for (ae = 0; ae < ve; ae += 1) Je[ae].nodes?.a?.set_position();
        for (ae = 0; ae < ve; ae += 1) Je[ae].nodes?.a?.set_transform();
      }
      ju(e, Je, Rt);
    }
  }
  s && Yn(() => {
    if (b !== void 0)
      for (w of b)
        w.nodes?.a?.apply();
  });
}
function Zu(e, t, n, a, i, s, o, l) {
  var d = (o & ll) !== 0 ? (o & fl) === 0 ? /* @__PURE__ */ fo(n, !1, !1) : qa(n) : null, u = (o & ul) !== 0 ? qa(i) : null;
  return {
    v: d,
    i: u,
    e: ln(() => (s(t, d ?? n, u ?? i, l), () => {
      e.delete(a);
    }))
  };
}
function fa(e, t, n) {
  if (e.nodes)
    for (var a = e.nodes.start, i = e.nodes.end, s = t && (t.f & 33554432) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : n; a !== null; ) {
      var o = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Br(a)
      );
      if (fn(s, a), a === i)
        return;
      a = o;
    }
}
function gr(e, t, n) {
  t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
function la(e, t, n) {
  rs(() => {
    var a = oi(() => t(e, n?.()) || {});
    if (n && a?.update) {
      var i = !1, s = (
        /** @type {any} */
        {}
      );
      Aa(() => {
        var o = n();
        _u(o), i && so(s, o) && (s = o, a.update(o));
      }), i = !0;
    }
    if (a?.destroy)
      return () => (
        /** @type {Function} */
        a.destroy()
      );
  });
}
function lr(e, t, n, a, i, s) {
  var o = (
    /** @type {any} */
    e[Si]
  );
  if (ue || o !== n || o === void 0 || // for edge case of `class={undefined}`
  // custom renderers only deal in attributes, so rather than toggling individual classes
  // (which would mean editing the `class` attribute), always set the whole thing
  Ji) {
    var l = Gu(n, a, s);
    (!ue || l !== ui(e, "class")) && (l == null ? di(e, "class") : e.className = l), e[Si] = n;
  } else if (s && i !== s)
    for (var d in s) {
      var u = !!s[d];
      (i == null || u !== !!i[d]) && Cu(
        /** @type {HTMLElement} */
        e,
        d,
        u
      );
    }
  return s;
}
function xi(e, t = {}, n, a) {
  for (var i in n) {
    var s = n[i];
    t[i] !== s && (n[i] == null ? Tu(
      /** @type {HTMLElement} */
      e,
      i
    ) : ku(
      /** @type {HTMLElement} */
      e,
      i,
      s,
      a
    ));
  }
}
function $s(e, t, n, a) {
  var i = (
    /** @type {any} */
    e[Fi]
  );
  if (ue || i !== t || Ji) {
    var s = qu(t, a);
    (!ue || s !== ui(e, "style")) && (s == null ? di(e, "style") : Ru(
      /** @type {HTMLElement} */
      e,
      s
    )), e[Fi] = t;
  } else a && (Array.isArray(a) ? (xi(e, n?.[0], a[0]), xi(e, n?.[1], a[1], "important")) : xi(e, n, a));
  return a;
}
function Ju(e, t) {
  t ? Vi(e, "selected") || Po(e, "selected", "") : di(e, "selected");
}
function Xu(e, t) {
  var n = e.__defaultValue, a = e.multiple, i = a ? n ?? [] : null;
  if (!(a && !Ra(i))) {
    e.selectedIndex;
    for (var s of e.options) {
      var o = Vn(s);
      Ju(
        s,
        a ? (
          /** @type {any[]} */
          i.includes(o)
        ) : cs(o, n)
      );
    }
  }
}
function Zo(e, t, n = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!Ra(t))
      return _l();
    for (var a of e.options)
      a.selected = t.includes(Vn(a));
    return;
  }
  for (a of e.options) {
    var i = Vn(a);
    if (cs(i, t)) {
      a.selected = !0;
      return;
    }
  }
  (!n || t !== void 0) && (e.selectedIndex = -1);
}
function La(e) {
  var t = new MutationObserver((n) => {
    n.every(Qu) || ("__defaultValue" in e && Xu(e), "__value" in e && Zo(e, e.__value));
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
  }), ts(() => {
    t.disconnect();
  });
}
function Ba(e, t, n = t) {
  var a = /* @__PURE__ */ new WeakSet(), i = !0;
  ss(e, "change", (s) => {
    var o = s ? "[selected]" : ":checked", l;
    if (e.multiple)
      l = [].map.call(e.querySelectorAll(o), Vn);
    else {
      var d = e.querySelector(o) ?? // will fall back to first non-disabled option if no option is selected
      e.querySelector("option:not([disabled])");
      l = d && Vn(d);
    }
    n(l), e.__value = l, He !== null && a.add(He);
  }), rs(() => {
    var s = t();
    if (!(e === document.activeElement && a.has(
      /** @type {Batch} */
      Mt
    ))) {
      if (Zo(e, s, i), i && s === void 0) {
        var o = e.querySelector(":checked");
        o !== null && (s = Vn(o), n(s));
      }
      e.__value = s, i = !1;
    }
  });
}
function Vn(e) {
  return "__value" in e ? e.__value : e.value;
}
function Qu(e) {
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
const ed = /* @__PURE__ */ Symbol("is custom element"), td = /* @__PURE__ */ Symbol("is html"), rd = ol ? "link" : "LINK";
function hr(e) {
  if (ue) {
    var t = !1, n = () => {
      if (!t) {
        if (t = !0, Vi(e, "value")) {
          var a = e.value;
          Q(e, "value", null), e.value = a;
        }
        if (Vi(e, "checked")) {
          var i = e.checked;
          Q(e, "checked", null), e.checked = i;
        }
      }
    };
    e[ca] = n, Yn(n), bo();
  }
}
function Q(e, t, n, a) {
  var i = nd(e);
  if (!(ue && (i[t] = ui(e, t), t === "src" || t === "srcset" || t === "href" && vs(e) === rd))) {
    var s = i[t];
    s !== (i[t] = n) && (n == null ? di(e, t) : typeof n != "string" && ad(e).has(t) ? e[t] = n : ue && (typeof n == "number" || typeof n == "boolean") && s === String(n) || Po(e, t, n));
  }
}
function nd(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[js] ??= {
      [ed]: vs(e).includes("-"),
      [td]: e.namespaceURI === cl
    }
  );
}
var Ms = /* @__PURE__ */ new Map();
function ad(e) {
  var t = ui(e, "is"), n = t || vs(e), a = Ms.get(n);
  if (a) return a;
  a = /* @__PURE__ */ new Set(), (!customElements || !(t || n.includes("-")) || customElements.get(t || n.toLowerCase())) && Ms.set(n, a);
  for (var i, s = e, o = Element.prototype; o !== s; ) {
    i = Qs(s);
    for (var l in i)
      i[l].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      l !== "innerHTML" && l !== "textContent" && l !== "innerText" && a.add(l);
    s = ri(s);
  }
  return a;
}
function Dr(e, t, n = t) {
  var a = /* @__PURE__ */ new WeakSet();
  ss(e, "input", async (i) => {
    var s = i ? e.defaultValue : e.value;
    if (s = yi(e) ? ki(s) : s, n(s), He !== null && a.add(He), await cu(), s !== (s = t())) {
      var o = e.selectionStart, l = e.selectionEnd, d = e.value.length;
      if (e.value = s ?? "", l !== null) {
        var u = e.value.length;
        o === l && l === d && u > d ? (e.selectionStart = u, e.selectionEnd = u) : (e.selectionStart = o, e.selectionEnd = Math.min(l, u));
      }
    }
  }), // If we are hydrating and the value has since changed,
  // then use the updated value from the input instead.
  (ue && e.defaultValue !== e.value || // If defaultValue is set, then value == defaultValue
  // TODO Svelte 6: remove input.value check and set to empty string?
  oi(t) == null && e.value) && (n(yi(e) ? ki(e.value) : e.value), He !== null && a.add(He)), Aa(() => {
    var i = t();
    e === document.activeElement && a.has(
      /** @type {Batch} */
      Mt
    ) || yi(e) && i === ki(e.value) || e.type === "date" && !i && !e.value || i !== e.value && (e.value = i ?? "");
  });
}
const wi = /* @__PURE__ */ new Set();
function id(e, t, n, a, i = a) {
  var s = n.getAttribute("type") === "checkbox", o = e;
  let l = !1;
  if (t !== null)
    for (var d of t)
      o = o[d] ??= [];
  o.push(n), ss(
    n,
    "change",
    () => {
      var u = n.__value;
      s && (u = zs(o, u, n.checked)), i(u);
    },
    // TODO better default value handling
    () => i(s ? [] : null)
  ), Aa(() => {
    var u = a();
    if (ue && n.defaultChecked !== n.checked) {
      l = !0;
      return;
    }
    s ? (u = u || [], n.checked = u.includes(n.__value)) : n.checked = cs(n.__value, u);
  }), ts(() => {
    var u = o.indexOf(n);
    u !== -1 && o.splice(u, 1);
  }), wi.has(o) || (wi.add(o), Yn(() => {
    o.sort((u, c) => u.compareDocumentPosition(c) === 4 ? -1 : 1), wi.delete(o);
  })), Yn(() => {
    if (l) {
      var u;
      if (s)
        u = zs(o, u, n.checked);
      else {
        var c = o.find((b) => b.checked);
        u = c?.__value;
      }
      i(u);
    }
  });
}
function zs(e, t, n) {
  for (var a = /* @__PURE__ */ new Set(), i = 0; i < e.length; i += 1)
    e[i].checked && a.add(e[i].__value);
  return n || a.delete(t), Array.from(a);
}
function yi(e) {
  var t = e.type;
  return t === "number" || t === "range";
}
function ki(e) {
  return e === "" ? null : +e;
}
function Ti(e, t) {
  return e === t || e?.[sn] === t;
}
function sd(e = es(), t, n, a) {
  var i = (
    /** @type {ComponentContext} */
    Ut.r
  ), s = (
    /** @type {Effect} */
    Ie
  );
  return rs(() => {
    var o, l;
    return Aa(() => {
      o = l, l = [], oi(() => {
        Ti(n(...l), e) || (t(e, ...l), o && Ti(n(...o), e) && t(null, ...o));
      });
    }), () => {
      let d = s;
      for (; d !== i && d.parent !== null && d.parent.f & 33554432; )
        d = d.parent;
      const u = () => {
        l && Ti(n(...l), e) && t(null, ...l);
      }, c = d.teardown;
      d.teardown = () => {
        u(), c?.();
      };
    };
  }), e;
}
function mr(e, t, n, a) {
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
  var u = /* @__PURE__ */ ai(d), c = (
    /** @type {Effect} */
    Ie
  );
  return (
    /** @type {() => V} */
    (function(b, T) {
      if (arguments.length > 0) {
        const O = T ? r(u) : b;
        return p(u, O), i !== void 0 && (i = O), b;
      }
      return (c.f & 16384) !== 0 ? u.v : r(u);
    })
  );
}
function od(e) {
  return new ld(e);
}
class ld {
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
      var d = /* @__PURE__ */ fo(l, !1, !1);
      return n.set(o, d), d;
    };
    const i = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(o, l) {
          return r(n.get(l) ?? a(l, Reflect.get(o, l)));
        },
        has(o, l) {
          return l === sl ? !0 : (r(n.get(l) ?? a(l, Reflect.get(o, l))), Reflect.has(o, l));
        },
        set(o, l, d) {
          return p(n.get(l) ?? a(l, d), d), Reflect.set(o, l, d);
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
    this.#r = t.hydrate ? Vu(t.component, s) : jo(t.component, s), (!t?.props?.$$host || t.sync === !1) && Qt(), this.#e = i.$$events;
    for (const o of Object.keys(this.#r))
      o === "$set" || o === "$destroy" || o === "$on" || ga(this, o, {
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
      Uu(this.#r);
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
let Jo;
typeof HTMLElement == "function" && (Jo = class extends HTMLElement {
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
          const o = Bo("slot");
          i !== "default" && (o.name = i), v(s, o);
        };
      };
      var e = t;
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, a = ud(this);
      for (const i of this.$$s)
        i in a && (i === "default" && !this.$$d.children ? (this.$$d.children = t(i), n.default = !0) : n[i] = t(i));
      for (const i of this.attributes) {
        const s = this.$$g_p(i.name);
        s in this.$$d || (this.$$d[s] = Pa(s, i.value, this.$$p_d, "toProp"));
      }
      for (const i in this.$$p_d)
        !(i in this.$$d) && this[i] !== void 0 && (this.$$d[i] = this[i], delete this[i]);
      this.$$c = od({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = Ql(() => {
        Aa(() => {
          this.$$r = !0;
          for (const i of Ua(this.$$c)) {
            if (!this.$$p_d[i]?.reflect) continue;
            this.$$d[i] = this.$$c[i];
            const s = Pa(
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
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = Pa(e, n, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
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
    return Ua(this.$$p_d).find(
      (t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e
    ) || e;
  }
});
function Pa(e, t, n, a) {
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
function ud(e) {
  const t = {};
  return e.childNodes.forEach((n) => {
    t[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), t;
}
function Xo(e, t, n, a, i, s) {
  let o = class extends Jo {
    constructor() {
      super(e, n, i), this.$$p_d = t;
    }
    static get observedAttributes() {
      return Ua(t).map(
        (l) => (t[l].attribute || l).toLowerCase()
      );
    }
  };
  return Ua(t).forEach((l) => {
    ga(o.prototype, l, {
      get() {
        return this.$$c && l in this.$$c ? this.$$c[l] : this.$$d[l];
      },
      set(d) {
        d = Pa(l, d, t), this.$$d[l] = d;
        var u = this.$$c;
        if (u) {
          var c = nn(u, l)?.get;
          c ? u[l] = d : u.$set({ [l]: d });
        }
      }
    });
  }), a.forEach((l) => {
    ga(o.prototype, l, {
      get() {
        return this.$$c?.[l];
      }
    });
  }), s && (o = s(o)), e.element = /** @type {any} */
  o, o;
}
class Zr extends Error {
  status;
  retryAfterMs;
  constructor(t, n, a) {
    super(n), this.status = t, this.retryAfterMs = a;
  }
}
const dd = "nexos-unauthorized";
function fd(e, t = Date.now()) {
  if (!e) return;
  const n = e.trim();
  if (/^\d+$/.test(n)) return Number(n) * 1e3;
  const a = Date.parse(n);
  return Number.isNaN(a) ? void 0 : Math.max(0, a - t);
}
function cd(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) + (/[.!?]$/.test(e) ? "" : ".") : "";
}
const vd = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;
async function Fr(e, t, n) {
  if (!vd.test(e) || !t.startsWith("/"))
    throw new Zr(0, "Die Adresse der Schnittstelle ist ungültig.");
  let a;
  try {
    a = await fetch(e + t, { method: "GET", credentials: "same-origin", signal: n });
  } catch (s) {
    throw n?.aborted ? s : new Zr(0, "Keine Verbindung zum Server.");
  }
  let i = null;
  try {
    i = await a.json();
  } catch {
  }
  if (!a.ok) {
    const s = a.status === 401 ? "Die Sitzung ist abgelaufen. Bitte neu anmelden." : a.status === 429 ? "Zu viele Anfragen. Die Werte werden gleich erneut geladen." : typeof i?.error == "string" && i.error ? i.error : `Fehler ${a.status}`, o = a.status === 429 ? fd(a.headers.get("Retry-After")) : void 0;
    throw new Zr(a.status, cd(s), o);
  }
  return i;
}
const Qo = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
function Or(e) {
  if (e == null || !Number.isFinite(e) || e < 0) return "–";
  const t = ["B", "KiB", "MiB", "GiB", "TiB"];
  let n = e, a = 0;
  for (; n >= 1024 && a < t.length - 1; )
    n /= 1024, a++;
  return `${a === 0 ? String(Math.round(n)) : Qo.format(n)} ${t[a]}`;
}
function Va(e) {
  return e == null || !Number.isFinite(e) ? "–" : `${Qo.format(e)} %`;
}
function Ya(e) {
  if (!e) return "–";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
}
function el(e) {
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
function tl(e) {
  return e.publicPort ? `${e.ip ? e.ip + ":" : ""}${e.publicPort} → ${e.privatePort}/${e.type}` : `${e.privatePort}/${e.type}`;
}
const _d = "***";
function pd(e) {
  const t = e.indexOf("="), n = t < 0 ? e : e.slice(0, t), a = t < 0 ? "" : e.slice(t + 1);
  return { name: n, value: a, secret: a === _d };
}
function Ls(e) {
  return e == null || !Number.isFinite(e) ? 0 : Math.max(0, Math.min(100, e));
}
function hd(e) {
  const t = e.split("@")[0].split("/").pop()?.split(":")[0] || "";
  return ["nginx", "httpd", "caddy", "traefik"].includes(t) ? "web" : ["redis", "postgres", "mysql", "mariadb", "mongo"].includes(t) ? "database" : ["jellyfin", "plex", "emby"].includes(t) ? "media" : "box";
}
function gd(e, t, n) {
  const a = (e ?? []).filter((d) => d.type === "tcp" && d.publicPort && Number.isInteger(d.publicPort) && d.publicPort > 0 && d.publicPort <= 65535), i = /^(https?):([1-9][0-9]{0,4})$/.exec(t || "");
  if (t && !i) return;
  const s = i ? a.find((d) => d.publicPort === Number(i[2])) : [443, 80, 8443, 8080, 3e3, 8096].map((d) => a.find((u) => u.privatePort === d)).find(Boolean);
  if (!s) return;
  const o = i?.[1] ?? ([443, 8443].includes(s.privatePort) ? "https" : "http"), l = s.ip === "127.0.0.1" || s.ip === "::1";
  if (!(!l && !["0.0.0.0", "::", n].includes(s.ip || "")))
    return { local: l, url: o + "://" + (l ? "127.0.0.1" : n) + ":" + s.publicPort + "/" };
}
const md = () => ({
  setTimeout: (e, t) => globalThis.setTimeout(e, t),
  clearTimeout: (e) => globalThis.clearTimeout(e),
  isHidden: () => document.hidden,
  onVisibility: (e) => (document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e))
});
function bd(e) {
  const t = e?.status;
  return typeof t == "number" ? t : 0;
}
function Ed(e) {
  const t = e?.retryAfterMs;
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? t : void 0;
}
function xd(e) {
  const t = e.deps;
  let n = !1, a = !1, i, s = null;
  const o = () => {
    i !== void 0 && t.clearTimeout(i), i = void 0;
  }, l = (T) => {
    o(), !(n || t.isHidden()) && (i = t.setTimeout(() => {
      i = void 0, u();
    }, T));
  }, d = (T) => {
    n = !0, o(), b(), e.onstop(T);
  }, u = async () => {
    if (n || a || t.isHidden()) return;
    a = !0, s = new AbortController();
    const T = s, O = t.setTimeout(() => T.abort(), e.timeoutMs);
    let A = e.intervalMs;
    try {
      await e.request(T.signal);
    } catch (te) {
      if (n) return;
      const w = bd(te);
      if (w === 401 || w === 403) {
        e.onerror(te), d(w);
        return;
      }
      w === 429 && (A = Ed(te) ?? e.intervalMs), e.onerror(te);
    } finally {
      t.clearTimeout(O), a = !1, s === T && (s = null);
    }
    l(A);
  }, c = () => {
    n || (t.isHidden() ? o() : !a && i === void 0 && u());
  }, b = t.onVisibility(c);
  return u(), () => {
    n = !0, o(), s?.abort(), b();
  };
}
var Ri = /* @__PURE__ */ h('<p class="muted" role="status">Lädt …</p>'), Bs = /* @__PURE__ */ h('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), wd = /* @__PURE__ */ h('<span class="badge warn">Ja, voller Zugriff auf den Server</span>'), yd = /* @__PURE__ */ h('<div class="meters"><div><div class="row"><span>Prozessor</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div> <div><div class="row"><span>Arbeitsspeicher</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div></div> <dl class="kv"><dt>Netzwerk empfangen</dt><dd> </dd> <dt>Netzwerk gesendet</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl> <p class="muted small">Wird alle 5 Sekunden aktualisiert.</p>', 1), kd = /* @__PURE__ */ h('<p class="alert" role="alert"> </p>'), Td = /* @__PURE__ */ h('<section class="panel"><h3>Auslastung</h3> <!></section>'), Rd = /* @__PURE__ */ h('<p class="muted">Keine Ports veröffentlicht.</p>'), Cd = /* @__PURE__ */ h('<li class="mono"> </li>'), Ps = /* @__PURE__ */ h('<ul class="list"></ul>'), Ad = /* @__PURE__ */ h('<p class="muted">Mit keinem Netzwerk verbunden.</p>'), Nd = /* @__PURE__ */ h('<span class="mono muted"> </span>'), Dd = /* @__PURE__ */ h("<li> <!></li>"), Sd = /* @__PURE__ */ h('<p class="muted">Keine Einhängungen.</p>'), Fd = /* @__PURE__ */ h('<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td></tr>'), Od = /* @__PURE__ */ h('<div class="table-wrap"><table><thead><tr><th>Art</th><th>Quelle</th><th>Ziel im Container</th><th>Zugriff</th></tr></thead><tbody></tbody></table></div>'), Id = /* @__PURE__ */ h('<p class="muted">Keine Umgebungsvariablen gesetzt.</p>'), $d = /* @__PURE__ */ h('<span class="badge muted">verborgen</span>'), Md = /* @__PURE__ */ h('<dt class="mono"> </dt> <dd class="mono"> <!></dd>', 1), zd = /* @__PURE__ */ h('<dl class="kv"></dl> <p class="muted small">Werte, die der Server als geheim erkennt, werden durch *** ersetzt.</p>', 1), Ld = /* @__PURE__ */ h('<section class="panel"><h2 class="detail-title"> <span> </span></h2> <dl class="kv"><dt>Image</dt><dd> </dd> <dt>Kennung</dt><dd class="mono"> </dd> <dt>Erstellt</dt><dd> </dd> <dt>Neustart-Richtlinie</dt><dd> </dd> <dt>Netzwerkmodus</dt><dd> </dd> <dt>Privilegiert</dt><dd><!></dd></dl></section> <!> <section class="panel"><h3>Ports</h3> <!></section> <section class="panel"><h3>Netzwerke</h3> <!></section> <section class="panel"><h3>Einhängungen</h3> <!></section> <section class="panel"><h3>Grenzen</h3> <dl class="kv"><dt>Arbeitsspeicher</dt><dd> </dd> <dt>Prozessorkerne</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl></section> <section class="panel"><h3>Umgebungsvariablen</h3> <!></section>', 1), Bd = /* @__PURE__ */ h('<p class="muted small">Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>'), Pd = /* @__PURE__ */ h('<p class="muted">Das Protokoll ist leer.</p>'), Vd = /* @__PURE__ */ h('<pre class="log" tabindex="0" aria-label="Protokoll des Containers"> </pre>'), Yd = /* @__PURE__ */ h("<!> <!>", 1), Ud = /* @__PURE__ */ h('<div class="bar start"><button class="btn" type="button">← Zurück zur Liste</button> <button class="btn" type="button">Aktualisieren</button></div> <!> <!> <section class="panel"><div class="row"><h3>Protokoll</h3> <label class="tail">Letzte Zeilen <select><option>100</option><option>200</option><option>500</option><option>1000</option></select></label></div> <!></section>', 1);
function rl(e, t) {
  Xi(t, !0);
  let n = mr(t, "apiBase"), a = mr(t, "id"), i = mr(t, "onback"), s = mr(t, "onunauthorized", 7, () => {
  }), o = /* @__PURE__ */ z(null), l = /* @__PURE__ */ z("loading"), d = /* @__PURE__ */ z(""), u = /* @__PURE__ */ z(0), c = /* @__PURE__ */ z(null), b = /* @__PURE__ */ z(""), T = /* @__PURE__ */ z(200), O = /* @__PURE__ */ z(null), A = /* @__PURE__ */ z("loading"), te = /* @__PURE__ */ z(""), w = /* @__PURE__ */ z(0), ae = /* @__PURE__ */ z(void 0);
  Wr(() => {
    r(ae)?.focus();
  });
  const H = (G, _e) => (G instanceof Zr && G.status === 401 && s()(), G instanceof Zr ? G.message : _e);
  Wr(() => {
    const G = n(), _e = a();
    r(u);
    const it = new AbortController();
    return p(l, "loading"), p(d, ""), Fr(G, `/containers/${encodeURIComponent(_e)}`, it.signal).then((Qe) => {
      p(o, Qe, !0), p(l, "ready");
    }).catch((Qe) => {
      it.signal.aborted || (p(d, H(Qe, "Der Container konnte nicht geladen werden."), !0), p(l, "error"));
    }), () => it.abort();
  }), Wr(() => {
    const G = n(), _e = a();
    if (!(r(o)?.state === "running")) {
      p(c, null), p(b, "");
      return;
    }
    return xd({
      intervalMs: 5e3,
      timeoutMs: 4e3,
      deps: md(),
      request: async (Qe) => {
        p(c, await Fr(G, `/containers/${encodeURIComponent(_e)}/stats`, Qe), !0), p(b, "");
      },
      onerror: (Qe) => {
        p(b, H(Qe, "Die Auslastung konnte nicht geladen werden."), !0);
      },
      onstop: () => {
      }
    });
  }), Wr(() => {
    const G = n(), _e = a(), it = r(T);
    r(w);
    const Qe = new AbortController();
    return p(A, "loading"), p(te, ""), Fr(G, `/containers/${encodeURIComponent(_e)}/logs?tail=${it}`, Qe.signal).then((Dt) => {
      p(O, Dt, !0), p(A, "ready");
    }).catch((Dt) => {
      Qe.signal.aborted || (p(te, H(Dt, "Das Protokoll konnte nicht geladen werden."), !0), p(A, "error"));
    }), () => Qe.abort();
  });
  const Z = /* @__PURE__ */ Oe(() => r(o) ? el(r(o).state) : null), j = /* @__PURE__ */ Oe(() => (r(o)?.env ?? []).map(pd)), We = (G, _e) => !G || G <= 0 ? "unbegrenzt" : _e(G);
  var Be = {
    get apiBase() {
      return n();
    },
    set apiBase(G) {
      n(G), Qt();
    },
    get id() {
      return a();
    },
    set id(G) {
      a(G), Qt();
    },
    get onback() {
      return i();
    },
    set onback(G) {
      i(G), Qt();
    },
    get onunauthorized() {
      return s();
    },
    set onunauthorized(G = () => {
    }) {
      s(G), Qt();
    }
  }, Je = Ud(), ve = Re(Je), Rt = k(ve);
  sd(Rt, (G) => p(ae, G), () => r(ae));
  var gt = f(Rt, 2);
  m(ve);
  var at = f(ve, 2);
  {
    var ar = (G) => {
      var _e = Ri();
      v(G, _e);
    }, ot = (G) => {
      var _e = Bs(), it = k(_e), Qe = R(it, !0), Dt = f(it, 2);
      m(_e), C(() => x(Qe, r(d))), V("click", Dt, () => Sr(u)), v(G, _e);
    };
    N(at, (G) => {
      r(l) === "loading" && !r(o) ? G(ar) : r(l) === "error" && G(ot, 1);
    });
  }
  var Ht = f(at, 2);
  {
    var cr = (G) => {
      var _e = Ld(), it = Re(_e), Qe = k(it), Dt = k(Qe), cn = f(Dt), qn = R(cn, !0);
      m(Qe);
      var Dn = f(Qe, 2), Ct = f(k(Dn)), ir = R(Ct, !0), vn = f(Ct, 3), jn = R(vn, !0), Sn = f(vn, 3), Da = R(Sn, !0), _n = f(Sn, 3), Kn = R(_n, !0), pn = f(_n, 3), St = R(pn, !0), Fn = f(pn, 3), hn = k(Fn);
      {
        var Tr = (W) => {
          var L = wd();
          v(W, L);
        }, Rr = (W) => {
          var L = en("Nein");
          v(W, L);
        };
        N(hn, (W) => {
          r(o).privileged ? W(Tr) : W(Rr, -1);
        });
      }
      m(Fn), m(Dn), m(it);
      var Wn = f(it, 2);
      {
        var fi = (W) => {
          var L = Td(), Ze = f(k(L), 2);
          {
            var qe = (je) => {
              var Et = yd(), xt = Re(Et), Ft = k(xt), Wt = k(Ft), _r = f(k(Wt)), Ar = R(_r, !0);
              m(Wt);
              var Nr = f(Wt, 2), ea = k(Nr);
              let Fa;
              m(Nr), m(Ft);
              var ta = f(Ft, 2), ra = k(ta), vi = f(k(ra)), _i = R(vi);
              m(ra);
              var na = f(ra, 2), _ = k(na);
              let E;
              m(na), m(ta), m(xt);
              var y = f(xt, 2), Y = f(k(y)), U = R(Y, !0), g = f(Y, 3), ut = R(g, !0), Ee = f(g, 3), Ot = R(Ee, !0);
              m(y), tn(2), C(
                (It, mt, wt, Se, Ye, yt, Pt, Zt, Vt) => {
                  x(Ar, It), Q(Nr, "aria-label", mt), Fa = $s(ea, "", Fa, { width: wt }), x(_i, `${Se ?? ""}${Ye ?? ""}`), Q(na, "aria-label", yt), E = $s(_, "", E, { width: Pt }), x(U, Zt), x(ut, Vt), x(Ot, r(c).pids);
                },
                [
                  () => Va(r(c).cpuPercent),
                  () => "Prozessor " + Va(r(c).cpuPercent),
                  () => Ls(r(c).cpuPercent) + "%",
                  () => Or(r(c).memoryBytes),
                  () => r(c).memoryLimitBytes > 0 ? " von " + Or(r(c).memoryLimitBytes) : "",
                  () => "Arbeitsspeicher " + Va(r(c).memoryPercent),
                  () => Ls(r(c).memoryPercent) + "%",
                  () => Or(r(c).networkRxBytes),
                  () => Or(r(c).networkTxBytes)
                ]
              ), v(je, Et);
            }, Nt = (je) => {
              var Et = kd(), xt = R(Et, !0);
              C(() => x(xt, r(b))), v(je, Et);
            }, lt = (je) => {
              var Et = Ri();
              v(je, Et);
            };
            N(Ze, (je) => {
              r(c) ? je(qe) : r(b) ? je(Nt, 1) : je(lt, -1);
            });
          }
          m(L), v(W, L);
        };
        N(Wn, (W) => {
          r(o).state === "running" && W(fi);
        });
      }
      var On = f(Wn, 2), ci = f(k(On), 2);
      {
        var De = (W) => {
          var L = Rd();
          v(W, L);
        }, In = (W) => {
          var L = Ps();
          Xe(L, 21, () => r(o).ports ?? [], Tt, (Ze, qe) => {
            var Nt = Cd(), lt = R(Nt, !0);
            C((je) => x(lt, je), [() => tl(r(qe))]), v(Ze, Nt);
          }), m(L), v(W, L);
        };
        N(ci, (W) => {
          (r(o).ports ?? []).length === 0 ? W(De) : W(In, -1);
        });
      }
      m(On);
      var Qr = f(On, 2), gn = f(k(Qr), 2);
      {
        var Zn = (W) => {
          var L = Ad();
          v(W, L);
        }, Sa = (W) => {
          var L = Ps();
          Xe(L, 21, () => r(o).networks ?? [], Tt, (Ze, qe) => {
            var Nt = Dd(), lt = k(Nt, !0), je = f(lt);
            {
              var Et = (xt) => {
                var Ft = Nd(), Wt = R(Ft);
                C(() => x(Wt, `(${r(qe).ip ?? ""})`)), v(xt, Ft);
              };
              N(je, (xt) => {
                r(qe).ip && xt(Et);
              });
            }
            m(Nt), C(() => x(lt, r(qe).name)), v(Ze, Nt);
          }), m(L), v(W, L);
        };
        N(gn, (W) => {
          (r(o).networks ?? []).length === 0 ? W(Zn) : W(Sa, -1);
        });
      }
      m(Qr);
      var Hr = f(Qr, 2), mn = f(k(Hr), 2);
      {
        var Jn = (W) => {
          var L = Sd();
          v(W, L);
        }, $n = (W) => {
          var L = Od(), Ze = k(L), qe = f(k(Ze));
          Xe(qe, 21, () => r(o).mounts ?? [], Tt, (Nt, lt) => {
            var je = Fd(), Et = k(je), xt = R(Et, !0), Ft = f(Et), Wt = R(Ft, !0), _r = f(Ft), Ar = R(_r, !0), Nr = f(_r), ea = R(Nr, !0);
            m(je), C(() => {
              x(xt, r(lt).type), x(Wt, r(lt).name || r(lt).source), x(Ar, r(lt).destination), x(ea, r(lt).rw ? "Lesen und Schreiben" : "Nur lesen");
            }), v(Nt, je);
          }), m(qe), m(Ze), m(L), v(W, L);
        };
        N(mn, (W) => {
          (r(o).mounts ?? []).length === 0 ? W(Jn) : W($n, -1);
        });
      }
      m(Hr);
      var jt = f(Hr, 2), Xn = f(k(jt), 2), At = f(k(Xn)), Gr = R(At, !0), Kt = f(At, 3), Mn = R(Kt, !0), Cr = f(Kt, 3), vr = R(Cr, !0);
      m(Xn), m(jt);
      var Qn = f(jt, 2), qr = f(k(Qn), 2);
      {
        var zt = (W) => {
          var L = Id();
          v(W, L);
        }, bn = (W) => {
          var L = zd(), Ze = Re(L);
          Xe(Ze, 21, () => r(j), Tt, (qe, Nt) => {
            var lt = Md(), je = Re(lt), Et = R(je, !0), xt = f(je, 2), Ft = k(xt, !0), Wt = f(Ft);
            {
              var _r = (Ar) => {
                var Nr = $d();
                v(Ar, Nr);
              };
              N(Wt, (Ar) => {
                r(Nt).secret && Ar(_r);
              });
            }
            m(xt), C(() => {
              x(Et, r(Nt).name), x(Ft, r(Nt).value);
            }), v(qe, lt);
          }), m(Ze), tn(2), v(W, L);
        };
        N(qr, (W) => {
          r(j).length === 0 ? W(zt) : W(bn, -1);
        });
      }
      m(Qn), C(
        (W, L, Ze, qe) => {
          x(Dt, `${r(o).name ?? ""} `), lr(cn, 1, `badge ${r(Z).tone ?? ""}`), x(qn, r(Z).label), x(ir, r(o).image), x(jn, r(o).id), x(Da, W), x(Kn, r(o).restartPolicy || "keine"), x(St, r(o).networkMode || "–"), x(Gr, L), x(Mn, Ze), x(vr, qe);
        },
        [
          () => Ya(r(o).created),
          () => We(r(o).limits?.memoryBytes, Or),
          () => We(r(o).limits?.cpus, (W) => String(W).replace(".", ",")),
          () => We(r(o).limits?.pidsLimit, String)
        ]
      ), v(G, _e);
    };
    N(Ht, (G) => {
      r(o) && r(Z) && G(cr);
    });
  }
  var Yr = f(Ht, 2), An = k(Yr), Na = f(k(An), 2), wr = f(k(Na)), yr = k(wr);
  yr.value = yr.__value = 100;
  var bt = f(yr);
  bt.value = bt.__value = 200;
  var Ur = f(bt);
  Ur.value = Ur.__value = 500;
  var Bt = f(Ur);
  Bt.value = Bt.__value = 1e3, m(wr), La(wr), m(Na), m(An);
  var Gt = f(An, 2);
  {
    var kr = (G) => {
      var _e = Ri();
      v(G, _e);
    }, qt = (G) => {
      var _e = Bs(), it = k(_e), Qe = R(it, !0), Dt = f(it, 2);
      m(_e), C(() => x(Qe, r(te))), V("click", Dt, () => Sr(w)), v(G, _e);
    }, Nn = (G) => {
      var _e = Yd(), it = Re(_e);
      {
        var Qe = (Ct) => {
          var ir = Bd();
          v(Ct, ir);
        };
        N(it, (Ct) => {
          r(O).truncated && Ct(Qe);
        });
      }
      var Dt = f(it, 2);
      {
        var cn = (Ct) => {
          var ir = Pd();
          v(Ct, ir);
        }, qn = /* @__PURE__ */ Oe(() => r(O).text.trim() === ""), Dn = (Ct) => {
          var ir = Vd(), vn = R(ir, !0);
          C(() => x(vn, r(O).text)), v(Ct, ir);
        };
        N(Dt, (Ct) => {
          r(qn) ? Ct(cn) : Ct(Dn, -1);
        });
      }
      v(G, _e);
    };
    N(Gt, (G) => {
      r(A) === "loading" && !r(O) ? G(kr) : r(A) === "error" ? G(qt, 1) : r(O) && G(Nn, 2);
    });
  }
  return m(Yr), V("click", Rt, function(...G) {
    i()?.apply(this, G);
  }), V("click", gt, () => {
    Sr(u), Sr(w);
  }), Ba(wr, () => r(T), (G) => p(T, G)), v(e, Je), Qi(Be);
}
Go(["click"]);
Xo(rl, { apiBase: {}, id: {}, onback: {}, onunauthorized: {} }, [], [], { mode: "open" });
function nl(e, t, n) {
  const a = e.filter((i) => i !== t);
  return a.splice(Math.max(0, n), 0, t), a;
}
function qi() {
  return { alias: "", icon: "", tags: [], folder: "" };
}
function ji(e, t) {
  return Object.hasOwn(e.cards, t) || (e.cards[t] = qi()), e.cards[t];
}
function Hd(e, t, n, a, i) {
  ji(e, t).folder = n, nl(a, t, i).forEach((s, o) => ji(e, s).rank = o + 1);
}
function Vs(e, t, n) {
  const a = Object.hasOwn(e.cards, t) ? e.cards[t] : qi(), i = Object.hasOwn(e.cards, n) ? e.cards[n] : qi();
  return (a.rank || 1 / 0) - (i.rank || 1 / 0) || (a.alias || t).localeCompare(i.alias || n, "de", { numeric: !0 });
}
const Gd = /* @__PURE__ */ new Map([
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
function Ys(e) {
  return Gd.get(e.split("@")[0].split("/").pop()?.split(":")[0].toLowerCase() ?? "");
}
async function qd(e) {
  if (e.size > 1048576 || !["image/png", "image/svg+xml"].includes(e.type)) throw Error("PNG oder SVG bis 1 MiB auswählen.");
  let t = e;
  if (e.type === "image/svg+xml") {
    const l = await e.text(), d = () => {
      throw Error("Für dieses SVG bitte eine PNG-Version verwenden.");
    };
    /<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(l) && d();
    const u = new DOMParser().parseFromString(l, "image/svg+xml").documentElement;
    (u.localName !== "svg" || u.namespaceURI !== "http://www.w3.org/2000/svg") && d();
    const c = [u, ...u.querySelectorAll("*")];
    c.length > 2e3 && d();
    for (const b of c) {
      ["svg", "g", "path", "circle", "line", "ellipse", "polygon", "polyline", "rect", "title", "desc", "defs", "linearGradient", "radialGradient", "stop", "clipPath"].includes(b.localName) || d();
      for (const T of b.attributes)
        (/^(on|style|href|src)/i.test(T.localName) || /url\s*\(\s*[^#]|javascript:|data:/i.test(T.value)) && d();
    }
    t = new Blob([new XMLSerializer().serializeToString(u)], { type: e.type });
  } else {
    const l = new DataView(await e.slice(0, 24).arrayBuffer());
    if (l.byteLength < 24 || l.getUint32(0) !== 2303741511 || l.getUint32(16) > 4096 || l.getUint32(20) > 4096) throw Error("PNG mit maximal 4096 × 4096 Pixeln auswählen.");
  }
  const n = new Image();
  n.src = await new Promise((l, d) => {
    const u = new FileReader();
    u.onload = () => l(String(u.result)), u.onerror = d, u.readAsDataURL(t);
  }), await n.decode();
  const a = document.createElement("canvas");
  a.width = a.height = 80;
  const i = 80 / Math.max(n.naturalWidth, n.naturalHeight), s = n.naturalWidth * i, o = n.naturalHeight * i;
  return a.getContext("2d").drawImage(n, (80 - s) / 2, (80 - o) / 2, s, o), a.toDataURL("image/png").split(",")[1];
}
function jd(e, t, n) {
  const a = { cpu: e.cpuPercent, ram: e.memoryBytes };
  if (n && t > n.time) {
    const i = (t - n.time) / 1e3;
    n.value.networkRxBytes <= e.networkRxBytes && (a.rx = (e.networkRxBytes - n.value.networkRxBytes) / i), n.value.networkTxBytes <= e.networkTxBytes && (a.tx = (e.networkTxBytes - n.value.networkTxBytes) / i);
  }
  return a;
}
function Kd(e, t, n) {
  const a = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  let l = !1, d = 0;
  async function u(T) {
    const O = new AbortController();
    i.set(T, O);
    try {
      const A = await Fr(e, "/containers/" + encodeURIComponent(T) + "/stats", O.signal);
      if (O.signal.aborted) return;
      const te = performance.now();
      t(T, jd(A, te, s.get(T))), s.set(T, { time: te, value: A });
    } catch (A) {
      if (O.signal.aborted) return;
      t(T), A instanceof Zr && A.status === 401 && (l = !0, n()), A instanceof Zr && A.status === 429 && (d = Date.now() + (A.retryAfterMs ?? 15e3));
    } finally {
      i.delete(T), a.has(T) && !O.signal.aborted && o.set(T, Date.now() + 7e3);
    }
  }
  function c() {
    if (!(l || document.hidden || Date.now() < d))
      for (const T of [...a].sort((O, A) => (o.get(O) ?? 0) - (o.get(A) ?? 0))) {
        if (i.size >= 2) return;
        !i.has(T) && (o.get(T) ?? 0) <= Date.now() && u(T);
      }
  }
  let b;
  return {
    show(T) {
      a.add(T), b ??= setInterval(c, 350), c();
    },
    hide(T) {
      a.delete(T), i.get(T)?.abort(), o.delete(T), s.delete(T), a.size || (clearInterval(b), b = void 0);
    },
    close() {
      l = !0, clearInterval(b);
      for (const T of i.values()) T.abort();
    }
  };
}
var Wd = /* @__PURE__ */ h('<div class="sortline"><button class="grip" draggable="true">⠿ Verschieben</button> <button class="mini">↑</button> <button class="mini">↓</button></div>'), Zd = /* @__PURE__ */ h('<img alt=""/>'), Jd = /* @__PURE__ */ Vr('<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v5l4 2"></path>'), Xd = /* @__PURE__ */ Vr('<path d="M12 2 21 7v10l-9 5-9-5V7zM8.5 16V8l7 8V8"></path>'), Qd = /* @__PURE__ */ Vr('<path d="M4 21 16 7M7 17l-1-6 7-8q7-3 7 4l-3 5h-4l1 2-4 3z"></path>'), ef = /* @__PURE__ */ Vr('<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"></path>'), tf = /* @__PURE__ */ Vr('<path d="M9 14c-3 3-6 0-7-7C1 1 7 2 12 4 17 2 23 1 22 7c-1 6-3 10-7 7M9 9v9c0 5 7 5 7-1h-3V9M6 9h1m10 0h1"></path>'), rf = /* @__PURE__ */ Vr('<circle cx="12" cy="12" r="10"></circle><ellipse cx="12" cy="12" rx="4" ry="10"></ellipse><path d="M2 12h20"></path>', 1), nf = /* @__PURE__ */ Vr('<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"></path>', 1), af = /* @__PURE__ */ Vr('<circle cx="12" cy="12" r="10"></circle><path d="M10 7v10l7-5z"></path>', 1), sf = /* @__PURE__ */ Vr('<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"></path>'), of = /* @__PURE__ */ Vr('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><!></svg>'), lf = /* @__PURE__ */ h('<button class="mini star" title="Favorit"> </button> <button class="mini"><svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 3h10l-1 8 3 3v1H5v-1l3-3zM12 15v7"></path></svg></button>', 1), uf = /* @__PURE__ */ h("<button> </button>"), df = /* @__PURE__ */ h('<div class="tagline"></div>'), ff = /* @__PURE__ */ h('<div class="small mono"> </div>'), cf = /* @__PURE__ */ h('<p class="small mono"> </p> <p class="small muted"> </p> <!>', 1), vf = /* @__PURE__ */ h("<span>CPU <b> </b></span>"), _f = /* @__PURE__ */ h("<span>RAM <b> </b></span>"), pf = /* @__PURE__ */ h('<span title="Empfangen / Senden"> </span>'), hf = /* @__PURE__ */ h('<div class="usage"><!> <!> <!></div>'), gf = /* @__PURE__ */ h('<span class="muted small">WebUI · lokal</span>'), mf = /* @__PURE__ */ h('<a class="launch" target="_blank" rel="noopener noreferrer">WebUI öffnen ↗</a>'), bf = /* @__PURE__ */ h('<span class="badge">Update läuft …</span>'), Ef = /* @__PURE__ */ h('<span class="badge">Prüfung läuft …</span>'), xf = /* @__PURE__ */ h('<span class="badge bad">Update fehlgeschlagen</span>'), wf = /* @__PURE__ */ h('<span class="badge bad">Prüfung fehlgeschlagen</span>'), yf = /* @__PURE__ */ h('<button class="badge warn">Update verfügbar</button>'), kf = /* @__PURE__ */ h('<span class="muted small">✓ Aktuell</span>'), Tf = /* @__PURE__ */ h('<button class="plain">Anpassen</button>'), Rf = /* @__PURE__ */ h('<button class="plain">Updates prüfen</button>'), Cf = /* @__PURE__ */ h('<!> <div class="foot"><!> <!></div> <div><!> <!> <button class="plain"> </button></div>', 1), Af = /* @__PURE__ */ h('<div class="mono"> </div>'), Ci = /* @__PURE__ */ h("<div> </div>"), Nf = /* @__PURE__ */ h('<button class="btn">Update vorbereiten</button>'), Df = /* @__PURE__ */ h("<div> </div> <!>", 1), Sf = /* @__PURE__ */ h('<div class="extra muted"><div> </div> <!> <!> <!></div>'), Ff = /* @__PURE__ */ h('<button class="btn">Wiederherstellen</button> <button class="btn danger">Sicherung entfernen</button>', 1), Of = /* @__PURE__ */ h('<button class="btn">Starten</button>'), If = /* @__PURE__ */ h('<button class="btn">Stoppen</button> <button class="btn">Neu starten</button>', 1), Us = /* @__PURE__ */ h('<button class="btn danger">Entfernen</button>'), $f = /* @__PURE__ */ h('<!> <button class="btn">Bearbeiten</button> <!>', 1), Mf = /* @__PURE__ */ h('<span class="muted">In diesem Status sind keine Aktionen verfügbar.</span>'), zf = /* @__PURE__ */ h('<div class="controls"><!></div>'), Lf = /* @__PURE__ */ h('<p class="small muted">Extern verwaltet · nur Anzeige</p>'), Bf = /* @__PURE__ */ h('<p>Der Container und seine interne Schreibschicht werden endgültig entfernt. Images, Volumes und Host-Ordner bleiben erhalten.</p> <label>Zum Bestätigen den Namen eingeben<input autocomplete="off"/></label>', 1), Pf = /* @__PURE__ */ h('<label>Freier Containername<input maxlength="63"/></label>'), Ai = /* @__PURE__ */ h("<p> </p>"), Vf = /* @__PURE__ */ h("<!> <!> <p>Sichere gemeinsam genutzte App-Daten vor dem Wechsel.</p>", 1), Yf = /* @__PURE__ */ h('<div class="confirm"><strong> </strong> <!> <div class="controls"><button class="btn">Abbrechen</button> <button> </button></div></div>'), Hs = /* @__PURE__ */ h("<!> <!> <!>", 1), Uf = /* @__PURE__ */ h('<section><!> <div class="row"><div class="identity"><span class="symbol" aria-hidden="true"><!></span> <div><button class="link" type="button"> </button> <div class="muted subtitle"> </div></div></div> <div class="markers"><!> <span> </span></div></div> <!> <!> <!></section>'), Hf = /* @__PURE__ */ h('<p class="muted"> </p>'), Gs = /* @__PURE__ */ h("<option> </option>"), Gf = /* @__PURE__ */ h('<select aria-label="Tag filtern"><option>Alle Tags</option><!></select>'), qf = /* @__PURE__ */ h('<button class="btn">Ansicht ▾</button> <button class="btn"> </button> <button class="btn">+ Ordner</button>', 1), jf = /* @__PURE__ */ h('<button class="btn"> </button>'), Kf = /* @__PURE__ */ h('<button class="badge warn"> </button>'), Wf = /* @__PURE__ */ h('<div class="summary muted"><!> </div>'), ua = /* @__PURE__ */ h('<p class="alert" role="alert"> </p>'), Zf = /* @__PURE__ */ h('<div class="preferences panel"><div class="modes" role="group" aria-label="Darstellung"><button class="tab">Kacheln</button> <button class="tab">Liste</button> <button class="tab">Kompakt</button></div> <div class="modes" role="group" aria-label="Auslastung"><button class="tab">CPU</button> <button class="tab">RAM</button> <button class="tab">Netzwerk</button></div></div>'), Jf = /* @__PURE__ */ h('<button class="btn"><span>●</span> </button>'), Xf = /* @__PURE__ */ h('<div class="pins"><strong>Angeheftet</strong> <!></div>'), Qf = /* @__PURE__ */ h('<button class="plain fold"> </button>'), ec = /* @__PURE__ */ h('<button class="grip" draggable="true">⠿</button> <button class="mini">↑</button> <button class="mini">↓</button>', 1), tc = /* @__PURE__ */ h('<img alt="" width="24" height="24"/>'), rc = /* @__PURE__ */ h('<span class="badge warn"> </span>'), nc = /* @__PURE__ */ h('<div><!> <button class="groupname"><span aria-hidden="true"> <!></span> <span class="muted"> </span> <!></button> <button class="plain">Bearbeiten</button></div>'), ac = /* @__PURE__ */ h('<h2>Ohne Ordner <span class="muted"> </span></h2>'), ic = /* @__PURE__ */ h('<div class="tiles"><!></div>'), sc = /* @__PURE__ */ h('<p class="muted">Keine Container</p>'), oc = /* @__PURE__ */ h("<!> <!>", 1), lc = /* @__PURE__ */ h('Keine passenden Container. <button class="btn">Filter löschen</button>', 1), Ni = /* @__PURE__ */ h('<section class="panel"><!></section>'), Di = /* @__PURE__ */ h('<button type="button" class="btn"> </button>'), uc = /* @__PURE__ */ h('<div class="picks"></div>'), dc = /* @__PURE__ */ h('<label>Ordnername<input maxlength="48" required=""/></label> <!>', 1), fc = /* @__PURE__ */ h('<p class="muted"> </p> <label>Anzeigename<input maxlength="64"/></label> <label>Ordner<select><option>Ohne Ordner</option><!></select></label> <label>Tags, mit Komma trennen<input placeholder="Privat, LAN, Test"/></label> <div class="picks"></div>', 1), cc = /* @__PURE__ */ h('<div class="picks"><img width="40" height="40" alt="Eigenes Icon"/><button type="button" class="plain">Bild entfernen</button></div>'), vc = /* @__PURE__ */ h('<input type="search" aria-label="Auswahl durchsuchen" placeholder="Auswahl durchsuchen"/>'), _c = /* @__PURE__ */ h('<small class="muted"> </small>'), pc = /* @__PURE__ */ h('<label><input type="checkbox"/> <span> <!><!></span></label>'), hc = /* @__PURE__ */ h('<fieldset><legend> </legend> <!> <div class="members"></div></fieldset>'), gc = /* @__PURE__ */ h('<p class="muted">Beim Auflösen bleiben alle Container unter „Ohne Ordner“ erhalten.</p>'), mc = /* @__PURE__ */ h('<button type="button" class="btn danger"> </button>'), bc = /* @__PURE__ */ h('<dialog aria-labelledby="edit-title"><form><h2 id="edit-title"> </h2> <!> <label>Eigenes Icon · PNG oder SVG<input type="file" accept="image/png,image/svg+xml"/></label> <!> <label>Symbol<input maxlength="8" placeholder="Automatisch"/></label> <div class="picks"></div> <!> <!> <!> <div class="controls"><!> <button type="button" class="btn">Abbrechen</button> <button class="btn primary">Speichern</button></div></form></dialog>'), Ec = /* @__PURE__ */ h('<div class="toolbar"><input type="search" aria-label="Container suchen" placeholder="Name, Image oder Tag suchen"/> <select aria-label="Status filtern"><option> </option><option> </option><option>Inaktiv</option><option> </option><option> </option></select> <!> <!> <!></div> <!> <!> <!> <!> <!> <div></div> <!>', 1), xc = /* @__PURE__ */ h('<p class="muted" role="status">Status wird geladen …</p>'), wc = /* @__PURE__ */ h('<dl class="kv"><dt>Dienst</dt> <dd role="status"><span> </span></dd> <dt>Engine-Version</dt><dd> </dd> <dt>Docker-Socket</dt><dd class="mono"> </dd> <dt>Plugin-Version</dt><dd> </dd></dl>'), yc = /* @__PURE__ */ h('<section class="panel"><h2>Docker auf diesem Server</h2> <dl class="kv"><dt>Name</dt><dd> </dd> <dt>Version</dt><dd> </dd> <dt>Speichertreiber</dt><dd> </dd> <dt>Datenverzeichnis</dt><dd class="mono"> </dd> <dt>Container gesamt</dt><dd> </dd></dl></section>'), kc = /* @__PURE__ */ h('<section class="panel" aria-label="Docker-Status"><div class="bar"><h2>Docker-Engine</h2> <button class="btn" type="button"> </button></div> <!></section> <!>', 1), Tc = /* @__PURE__ */ h('<button class="tab"> </button>'), Rc = /* @__PURE__ */ h('<button class="tab">Container & Updates</button>'), Cc = /* @__PURE__ */ h('<div class="submenu"><!> <!></div>'), Ac = /* @__PURE__ */ h('<p class="muted" role="status">Lädt …</p>'), Nc = /* @__PURE__ */ h('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), Dc = /* @__PURE__ */ h('<p class="badge ok" role="status"> </p>'), Sc = /* @__PURE__ */ h('<section class="panel"><h2>Frühere Containerstände</h2> <p class="muted">Die Sicherung enthält den alten Container. Eingebundene Ordner und Volumes werden gemeinsam genutzt. Änderungen an diesen Daten lassen sich hier nicht rückgängig machen.</p></section> <!>', 1), Fc = /* @__PURE__ */ h('<p class="muted">Keine Images vorhanden.</p>'), Oc = /* @__PURE__ */ h('<span class="muted">ohne Bezeichnung</span>'), Ic = /* @__PURE__ */ h('<span class="badge ok">In Benutzung</span>'), $c = /* @__PURE__ */ h('<span class="badge muted">Ungenutzt</span>'), Mc = /* @__PURE__ */ h('<tr><td><!><div class="mono muted"> </div></td><td> </td><td> </td><td><!></td></tr>'), zc = /* @__PURE__ */ h('<div class="table-wrap"><table><thead><tr><th>Bezeichnung</th><th>Größe</th><th>Erstellt</th><th>Verwendung</th></tr></thead><tbody></tbody></table></div>'), Lc = /* @__PURE__ */ h('<div class="confirm"><label> <input/></label> <button class="btn">Abbrechen</button> <button class="btn danger">Entfernen bestätigen</button></div>'), Bc = /* @__PURE__ */ h('<p role="status"> </p>'), Pc = /* @__PURE__ */ h('<h2>Eigenes Bridge-Netzwerk</h2> <p class="muted">Container im selben Netz erreichen sich über ihren Docker-Namen. Neue Ports werden dadurch nicht veröffentlicht.</p> <form class="controls"><label>nx-<input aria-label="Netzwerkname" required="" maxlength="44" placeholder="medien"/></label> <button class="btn">Netzwerk erstellen</button></form> <!> <!> <!>', 1), Vc = /* @__PURE__ */ h('<p class="muted">Keine Netzwerke vorhanden.</p>'), Yc = /* @__PURE__ */ h('<span class="muted"> </span>'), Uc = /* @__PURE__ */ h("<div> <!></div>"), Hc = /* @__PURE__ */ h('<span class="muted">keine</span>'), Gc = /* @__PURE__ */ h('<tr><td> <div class="mono muted"> </div></td><td> <!></td><td class="mono"></td><td></td></tr>'), qc = /* @__PURE__ */ h('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Adressbereich</th><th>Container</th></tr></thead><tbody></tbody></table></div>'), jc = /* @__PURE__ */ h('<section class="panel"><!> <!></section>'), Kc = /* @__PURE__ */ h('<p class="muted">Keine Volumes vorhanden.</p>'), Wc = /* @__PURE__ */ h('<tr><td class="mono"> </td><td> </td><td class="mono"> </td><td> </td><td> </td></tr>'), Zc = /* @__PURE__ */ h('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Pfad auf dem Server</th><th>Größe</th><th>Erstellt</th></tr></thead><tbody></tbody></table></div>'), Jc = /* @__PURE__ */ h('<div class="bar"><div class="tabs" role="group" aria-label="Bereiche von Docker"><button>Container</button> <button> </button> <!></div> <button class="btn" type="button"> </button></div> <div class="content"><!></div>', 1);
function Xc(e, t) {
  Xi(t, !0);
  const n = [], a = (_, E = to) => {
    var y = sa(), Y = Re(y);
    Xe(
      Y,
      19,
      E,
      (U) => U.idFull || U.id,
      (U, g, ut) => {
        const Ee = /* @__PURE__ */ Oe(() => bt(r(g).name)), Ot = /* @__PURE__ */ Oe(() => el(r(g).state)), It = /* @__PURE__ */ Oe(() => r(g).state === "exited" || r(g).state === "created"), mt = /* @__PURE__ */ Oe(() => r(g).state === "running" && !r(g).backup ? gd(r(g).ports, r(g).webUI, location.hostname) : void 0), wt = /* @__PURE__ */ Oe(() => hd(r(g).image)), Se = /* @__PURE__ */ Oe(() => r(g).image.split("@")[0].split("/").pop()?.split(":")[0]);
        var Ye = Uf();
        let yt;
        var Pt = k(Ye);
        {
          var Zt = ($) => {
            var B = Wd(), q = k(B), X = f(q, 2), P = f(X, 2);
            m(B), C(() => {
              Q(q, "aria-label", "Verschieben " + r(g).name), Q(X, "aria-label", r(g).name + " nach oben"), X.disabled = r(w) || r(ut) === 0, Q(P, "aria-label", r(g).name + " nach unten"), P.disabled = r(w) || r(ut) === E().length - 1;
            }), wn("dragstart", q, (J) => Da(J, "card", r(g).name)), wn("dragend", q, _n), V("click", q, () => hn("card", r(g).name)), V("click", X, () => jn(r(g).name, r(Ee).folder, r(ut) - 1)), V("click", P, () => jn(r(g).name, r(Ee).folder, r(ut) + 1)), v($, B);
          };
          N(Pt, ($) => {
            !r(g).backup && r(qt) && !r(St) && $(Zt);
          });
        }
        var Vt = f(Pt, 2), sr = k(Vt), or = k(sr), pr = k(or);
        {
          var pe = ($) => {
            var B = Zd();
            C(() => Q(B, "src", "data:image/png;base64," + r(Ee).picture)), v($, B);
          }, xe = ($) => {
            var B = en();
            C(() => x(B, r(Ee).icon)), v($, B);
          }, et = ($) => {
            var B = en();
            C((q) => x(B, q), [() => Ys(r(g).image)]), v($, B);
          }, kt = /* @__PURE__ */ Oe(() => !r(g).backup && Ys(r(g).image)), $t = ($) => {
            var B = of(), q = k(B);
            {
              var X = (ne) => {
                var Ae = Jd();
                v(ne, Ae);
              }, P = (ne) => {
                var Ae = Xd();
                v(ne, Ae);
              }, J = (ne) => {
                var Ae = Qd();
                v(ne, Ae);
              }, Ke = (ne) => {
                var Ae = ef();
                v(ne, Ae);
              }, _t = (ne) => {
                var Ae = tf();
                v(ne, Ae);
              }, pt = (ne) => {
                var Ae = rf();
                tn(2), v(ne, Ae);
              }, Me = (ne) => {
                var Ae = nf();
                tn(), v(ne, Ae);
              }, be = (ne) => {
                var Ae = af();
                tn(), v(ne, Ae);
              }, dt = (ne) => {
                var Ae = sf();
                v(ne, Ae);
              };
              N(q, (ne) => {
                r(g).backup ? ne(X) : r(Se) === "nginx" ? ne(P, 1) : r(Se) === "httpd" ? ne(J, 2) : r(Se) === "redis" ? ne(Ke, 3) : r(Se) === "postgres" ? ne(_t, 4) : r(wt) === "web" ? ne(pt, 5) : r(wt) === "database" ? ne(Me, 6) : r(wt) === "media" ? ne(be, 7) : ne(dt, -1);
              });
            }
            m(B), v($, B);
          };
          N(pr, ($) => {
            r(Ee).picture && !r(g).backup ? $(pe) : r(Ee).icon && !r(g).backup ? $(xe, 1) : r(kt) ? $(et, 2) : $($t, -1);
          });
        }
        m(or);
        var $e = f(or, 2), Fe = k($e), Pe = R(Fe, !0), tt = f(Fe, 2), se = R(tt, !0);
        m($e), m(sr);
        var he = f(sr, 2), Ue = k(he);
        {
          var rt = ($) => {
            var B = lf(), q = Re(B), X = R(q, !0), P = f(q, 2), J = R(P);
            C(() => {
              Q(q, "aria-label", "Favorit " + r(g).name), Q(q, "aria-pressed", !!r(Ee).favorite), q.disabled = r(w), x(X, r(Ee).favorite ? "★" : "☆"), Q(P, "title", r(Ee).pinned ? "Lösen" : "Anheften"), Q(P, "aria-label", "Anheften " + r(g).name), Q(P, "aria-pressed", !!r(Ee).pinned), P.disabled = r(w), Q(J, "fill", r(Ee).pinned ? "currentColor" : "none");
            }), V("click", q, () => vn(r(g).name, "favorite")), V("click", P, () => vn(r(g).name, "pinned")), v($, B);
          };
          N(Ue, ($) => {
            r(te) && !r(g).backup && $(rt);
          });
        }
        var M = f(Ue, 2), D = R(M, !0);
        m(he), m(Vt);
        var re = f(Vt, 2);
        {
          var ge = ($) => {
            var B = df();
            Xe(B, 21, () => r(Ee).tags, Tt, (q, X) => {
              var P = uf(), J = R(P);
              C(() => {
                Q(P, "aria-pressed", r(j) === r(X)), x(J, `#${r(X) ?? ""}`);
              }), V("click", P, () => p(j, r(j) === r(X) ? "" : r(X), !0)), v(q, P);
            }), m(B), v($, B);
          };
          N(re, ($) => {
            !r(g).backup && r(Ee).tags.length && $(ge);
          });
        }
        var de = f(re, 2);
        {
          var ie = ($) => {
            var B = cf(), q = Re(B), X = R(q), P = f(q, 2), J = R(P, !0), Ke = f(P, 2);
            Xe(Ke, 17, () => r(g).mounts ?? [], Tt, (_t, pt) => {
              var Me = ff(), be = R(Me);
              C(() => x(be, `${(r(pt).name || r(pt).source) ?? ""} → ${r(pt).destination ?? ""}`)), v(_t, Me);
            }), C(
              (_t) => {
                x(X, `${r(g).name ?? ""} · Container erstellt ${_t ?? ""}`), x(J, r(g).original ? "Ursprüngliche Neustartregel · " + r(g).originalPolicy : "Ältere Sicherung ohne ursprünglichen Namen und Neustartregel.");
              },
              [() => Ya(r(g).created)]
            ), v($, B);
          }, K = ($) => {
            var B = Cf(), q = Re(B);
            {
              var X = (S) => {
                const I = /* @__PURE__ */ Oe(() => r(Dt)[r(g).idFull]);
                var oe = hf(), Ve = k(oe);
                {
                  var ht = (ke) => {
                    var ze = vf(), Te = f(k(ze)), me = R(Te, !0);
                    m(ze), C((Le) => x(me, Le), [() => r(I) ? Va(r(I).cpu) : "–"]), v(ke, ze);
                  };
                  N(Ve, (ke) => {
                    r(A).cpu && ke(ht);
                  });
                }
                var Ne = f(Ve, 2);
                {
                  var ee = (ke) => {
                    var ze = _f(), Te = f(k(ze)), me = R(Te, !0);
                    m(ze), C((Le) => x(me, Le), [() => r(I) ? Or(r(I).ram) : "–"]), v(ke, ze);
                  };
                  N(Ne, (ke) => {
                    r(A).ram && ke(ee);
                  });
                }
                var le = f(Ne, 2);
                {
                  var ye = (ke) => {
                    var ze = pf(), Te = R(ze);
                    C((me, Le) => x(Te, `↓ ${me ?? ""} ↑ ${Le ?? ""}`), [
                      () => r(I)?.rx != null ? Or(r(I).rx) + "/s" : "–",
                      () => r(I)?.tx != null ? Or(r(I).tx) + "/s" : "–"
                    ]), v(ke, ze);
                  };
                  N(le, (ke) => {
                    r(A).network && ke(ye);
                  });
                }
                m(oe), la(oe, (ke, ze) => qn?.(ke, ze), () => r(g).idFull), v(S, oe);
              };
              N(q, (S) => {
                r(Qe) && r(g).state === "running" && S(X);
              });
            }
            var P = f(q, 2), J = k(P);
            {
              var Ke = (S) => {
                var I = gf();
                C(() => Q(I, "title", r(mt).url)), v(S, I);
              }, _t = (S) => {
                var I = mf();
                C(() => Q(I, "href", r(mt).url)), v(S, I);
              };
              N(J, (S) => {
                r(mt)?.local ? S(Ke) : r(mt) && S(_t, 1);
              });
            }
            var pt = f(J, 2);
            {
              var Me = (S) => {
                const I = /* @__PURE__ */ Oe(() => r(De)?.results[r(g).idFull]);
                var oe = sa(), Ve = Re(oe);
                {
                  var ht = (Te) => {
                    var me = bf();
                    v(Te, me);
                  }, Ne = (Te) => {
                    var me = Ef();
                    v(Te, me);
                  }, ee = (Te) => {
                    var me = xf();
                    v(Te, me);
                  }, le = (Te) => {
                    var me = wf();
                    v(Te, me);
                  }, ye = (Te) => {
                    var me = yf();
                    C(() => me.disabled = r(L) || !!r(De)?.installing), V("click", me, () => je(r(g), "update")), v(Te, me);
                  }, ke = /* @__PURE__ */ Oe(() => mn(r(I))), ze = (Te) => {
                    var me = kf();
                    C((Le) => Q(me, "title", Le), [() => Jn(r(I).checked)]), v(Te, me);
                  };
                  N(Ve, (Te) => {
                    r(De)?.installing === r(g).idFull ? Te(ht) : r(De)?.busy && (!r(De).only || r(De).only === r(g).idFull) ? Te(Ne, 1) : r(De)?.failed?.[r(g).idFull] ? Te(ee, 2) : r(I)?.error ? Te(le, 3) : r(ke) ? Te(ye, 4) : r(I) && Te(ze, 5);
                  });
                }
                v(S, oe);
              };
              N(pt, (S) => {
                u() && r(g).managed && S(Me);
              });
            }
            m(P);
            var be = f(P, 2);
            let dt;
            var ne = k(be);
            {
              var Ae = (S) => {
                var I = Tf();
                C(() => {
                  I.disabled = r(w), Q(I, "aria-label", "Anpassen " + r(g).name);
                }), V("click", I, () => hn("card", r(g).name)), v(S, I);
              };
              N(ne, (S) => {
                r(te) && S(Ae);
              });
            }
            var Jt = f(ne, 2);
            {
              var st = (S) => {
                var I = Rf();
                C(() => {
                  I.disabled = r(L) || r(In) || r(De)?.busy || r(De)?.installing === r(g).idFull, Q(I, "aria-label", "Updates prüfen für " + r(g).name);
                }), V("click", I, () => $n(r(g).idFull)), v(S, I);
              };
              N(Jt, (S) => {
                u() && r(g).managed && S(st);
              });
            }
            var nt = f(Jt, 2), F = R(nt);
            m(be), C(() => {
              dt = lr(be, 1, "tools", null, dt, { opened: r(yr) === r(g).idFull }), Q(nt, "aria-label", "Aktionen " + r(g).name), Q(nt, "aria-expanded", r(yr) === r(g).idFull), nt.disabled = r(L), x(F, `Aktionen ${r(yr) === r(g).idFull ? "▴" : "▾"}`);
            }), V("click", nt, () => {
              p(zt, void 0), p(yr, r(yr) === r(g).idFull ? "" : r(g).idFull, !0);
            }), v($, B);
          };
          N(de, ($) => {
            r(g).backup ? $(ie) : $(K, -1);
          });
        }
        var fe = f(de, 2);
        {
          var we = ($) => {
            var B = Hs(), q = Re(B);
            {
              var X = (Me) => {
                var be = Sf(), dt = k(be), ne = R(dt, !0), Ae = f(dt, 2);
                Xe(
                  Ae,
                  17,
                  () => r(g).ports ?? [],
                  Tt,
                  (F, S) => {
                    var I = Af(), oe = R(I, !0);
                    C((Ve) => x(oe, Ve), [() => tl(r(S))]), v(F, I);
                  },
                  (F) => {
                    tn();
                    var S = en("Keine Ports");
                    v(F, S);
                  }
                );
                var Jt = f(Ae, 2);
                Xe(Jt, 17, () => r(g).networks ?? [], Tt, (F, S) => {
                  var I = Ci(), oe = R(I);
                  C(() => x(oe, `${r(S).name ?? ""} · ${(r(S).ip || "–") ?? ""}`)), v(F, I);
                });
                var st = f(Jt, 2);
                {
                  var nt = (F) => {
                    const S = /* @__PURE__ */ Oe(() => r(De)?.results[r(g).idFull]);
                    var I = Df(), oe = Re(I), Ve = R(oe, !0), ht = f(oe, 2);
                    {
                      var Ne = (le) => {
                        var ye = Nf();
                        C(() => ye.disabled = r(L) || r(De)?.busy || !!r(De)?.installing), V("click", ye, () => je(r(g), "update")), v(le, ye);
                      }, ee = /* @__PURE__ */ Oe(() => mn(r(S)));
                      N(ht, (le) => {
                        r(ee) && le(Ne);
                      });
                    }
                    C((le) => x(Ve, le), [
                      () => r(S)?.error || (r(S) ? "Geprüft · " + Jn(r(S).checked) : "Noch nicht geprüft")
                    ]), v(F, I);
                  };
                  N(st, (F) => {
                    u() && r(g).managed && F(nt);
                  });
                }
                m(be), C(() => x(ne, r(g).status)), v(Me, be);
              };
              N(q, (Me) => {
                r(g).backup || Me(X);
              });
            }
            var P = f(q, 2);
            {
              var J = (Me) => {
                var be = zf(), dt = k(be);
                {
                  var ne = (st) => {
                    var nt = Ff(), F = Re(nt), S = f(F, 2);
                    C(() => {
                      F.disabled = r(L), S.disabled = r(L);
                    }), V("click", F, () => lt(r(g), "restore")), V("click", S, () => lt(r(g), "discard")), v(st, nt);
                  }, Ae = (st) => {
                    var nt = $f(), F = Re(nt);
                    {
                      var S = (Ne) => {
                        var ee = Of();
                        C(() => ee.disabled = r(L)), V("click", ee, () => je(r(g), "start")), v(Ne, ee);
                      }, I = (Ne) => {
                        var ee = If(), le = Re(ee), ye = f(le, 2);
                        C(() => {
                          le.disabled = r(L), ye.disabled = r(L);
                        }), V("click", le, () => lt(r(g), "stop")), V("click", ye, () => lt(r(g), "restart")), v(Ne, ee);
                      };
                      N(F, (Ne) => {
                        r(It) ? Ne(S) : Ne(I, -1);
                      });
                    }
                    var oe = f(F, 2), Ve = f(oe, 2);
                    {
                      var ht = (Ne) => {
                        var ee = Us();
                        C(() => ee.disabled = r(L)), V("click", ee, () => lt(r(g), "remove")), v(Ne, ee);
                      };
                      N(Ve, (Ne) => {
                        r(It) && Ne(ht);
                      });
                    }
                    C(() => oe.disabled = r(L)), V("click", oe, () => je(r(g), "edit")), v(st, nt);
                  }, Jt = (st) => {
                    var nt = Mf();
                    v(st, nt);
                  };
                  N(dt, (st) => {
                    r(g).backup && r(It) ? st(ne) : !r(g).backup && (r(It) || r(g).state === "running") ? st(Ae, 1) : st(Jt, -1);
                  });
                }
                m(be), v(Me, be);
              }, Ke = (Me) => {
                var be = Lf();
                v(Me, be);
              };
              N(P, (Me) => {
                d() && r(g).managed && r(g).idFull ? Me(J) : d() && Me(Ke, 1);
              });
            }
            var _t = f(P, 2);
            {
              var pt = (Me) => {
                const be = /* @__PURE__ */ Oe(() => r(zt).action), dt = /* @__PURE__ */ Oe(() => r(be) === "remove" || r(be) === "discard");
                var ne = Yf(), Ae = k(ne), Jt = R(Ae), st = f(Ae, 2);
                {
                  var nt = (ee) => {
                    var le = Bf(), ye = f(Re(le), 2), ke = f(k(ye));
                    hr(ke), m(ye), C(() => ke.disabled = r(L)), Dr(ke, () => r(bn), (ze) => p(bn, ze)), v(ee, le);
                  }, F = (ee) => {
                    var le = Vf(), ye = Re(le);
                    {
                      var ke = (Le) => {
                        var ft = Pf(), Xt = f(k(ft));
                        hr(Xt), m(ft), C(() => Xt.disabled = r(L)), Dr(Xt, () => r(W), (En) => p(W, En)), v(Le, ft);
                      };
                      N(ye, (Le) => {
                        r(g).original || Le(ke);
                      });
                    }
                    var ze = f(ye, 2);
                    {
                      var Te = (Le) => {
                        var ft = Ai(), Xt = R(ft);
                        C(() => x(Xt, `Der aktuelle Container „${r(W) ?? ""}“ wird selbst zur Sicherung. ${r(zt).current.state === "running" ? "Kurze Unterbrechung beim Wechsel. Der alte Stand wird gestartet." : "Der wiederhergestellte Container bleibt gestoppt."}`)), v(Le, ft);
                      }, me = (Le) => {
                        var ft = Ai(), Xt = R(ft);
                        C(() => x(Xt, `Der Container wird unter „${r(W) ?? ""}“ ohne sofortigen Start wiederhergestellt.`)), v(Le, ft);
                      };
                      N(ze, (Le) => {
                        r(zt).current ? Le(Te) : Le(me, -1);
                      });
                    }
                    tn(2), v(ee, le);
                  }, S = (ee) => {
                    var le = Ai(), ye = R(le);
                    C(() => x(ye, `Die Anwendung wird ${r(be) === "restart" ? "kurz unterbrochen und neu gestartet" : "bis zum nächsten Start angehalten"}.`)), v(ee, le);
                  };
                  N(st, (ee) => {
                    r(dt) ? ee(nt) : r(be) === "restore" ? ee(F, 1) : ee(S, -1);
                  });
                }
                var I = f(st, 2), oe = k(I), Ve = f(oe, 2);
                let ht;
                var Ne = R(Ve, !0);
                m(I), m(ne), C(
                  (ee) => {
                    x(Jt, `${Nt[r(be)] ?? ""} · ${r(g).name ?? ""}`), oe.disabled = r(L), ht = lr(Ve, 1, "btn", null, ht, { danger: r(dt) }), Ve.disabled = ee, x(Ne, r(L) ? "Bitte warten …" : Nt[r(be)] + " bestätigen");
                  },
                  [
                    () => r(L) || r(dt) && r(bn) !== r(g).name || r(be) === "restore" && !r(W).trim()
                  ]
                ), V("click", oe, () => p(zt, void 0)), V("click", Ve, () => je(r(g), r(be))), v(Me, ne);
              };
              N(_t, (Me) => {
                r(zt)?.id === r(g).idFull && Me(pt);
              });
            }
            v($, B);
          };
          N(fe, ($) => {
            (r(g).backup || r(yr) === r(g).idFull) && $(we);
          });
        }
        m(Ye), la(Ye, ($, B) => Kn?.($, B), () => ({ folder: r(Ee).folder, name: r(g).name })), C(
          ($) => {
            yt = lr(Ye, 1, "panel app-row", null, yt, {
              target: r(_e) === "card:" + r(g).name,
              tile: !r(g).backup
            }), Q(Ye, "aria-label", r(g).name), Q(Fe, "title", (r(Ee).alias ? r(Ee).alias + " · " : "") + r(g).name + " · " + r(g).image), Fe.disabled = r(L), Q(Fe, "data-id", r(g).idFull || r(g).id), x(Pe, r(g).original || r(Ee).alias || r(g).name), Q(tt, "title", r(g).image), x(se, $), lr(M, 1, `badge ${r(Ot).tone ?? ""}`), Q(M, "title", r(g).status), x(D, r(Ot).label);
          },
          [
            () => r(Ee).alias ? r(g).name : r(De)?.results[r(g).idFull]?.image?.replace("library/", "") || r(g).image.split("@")[0].replace("docker.io/library/", "")
          ]
        ), V("click", Fe, () => Nr(r(g))), v(U, Ye);
      },
      (U) => {
        var g = Hf(), ut = R(g, !0);
        C(() => x(ut, r(At) === "backups" ? "Noch keine Sicherungen vorhanden." : "Keine Container vorhanden.")), v(U, g);
      }
    ), v(_, y);
  }, i = (_) => {
    var E = Ec(), y = Re(E), Y = k(y);
    hr(Y);
    var U = f(Y, 2), g = k(U), ut = R(g);
    g.value = g.__value = "";
    var Ee = f(g), Ot = R(Ee);
    Ee.value = Ee.__value = "running";
    var It = f(Ee);
    It.value = It.__value = "other";
    var mt = f(It), wt = R(mt);
    mt.value = mt.__value = "favorites";
    var Se = f(mt), Ye = R(Se);
    Se.value = Se.__value = "updates", m(U), La(U);
    var yt = f(U, 2);
    {
      var Pt = (M) => {
        var D = Gf(), re = k(D);
        re.value = re.__value = "";
        var ge = f(re);
        Xe(ge, 17, () => r(pn), Tt, (de, ie) => {
          var K = Gs(), fe = R(K, !0), we = {};
          C(() => {
            x(fe, r(ie)), we !== (we = r(ie)) && (K.value = (K.__value = we) ?? "");
          }), v(de, K);
        }), m(D), La(D), Ba(D, () => r(j), (de) => p(j, de)), v(M, D);
      };
      N(yt, (M) => {
        r(pn).length && M(Pt);
      });
    }
    var Zt = f(yt, 2);
    {
      var Vt = (M) => {
        var D = qf(), re = Re(D), ge = f(re, 2), de = R(ge, !0), ie = f(ge, 2);
        C(() => {
          Q(re, "aria-expanded", r(Nn)), Q(ge, "aria-pressed", r(qt)), ge.disabled = r(w) || r(St) && !r(qt), x(de, r(qt) ? "Fertig" : "Sortieren"), ie.disabled = r(w);
        }), V("click", re, () => p(Nn, !r(Nn))), V("click", ge, () => {
          p(qt, !r(qt)), _n();
        }), V("click", ie, () => hn("folder")), v(M, D);
      };
      N(Zt, (M) => {
        r(te) && M(Vt);
      });
    }
    var sr = f(Zt, 2);
    {
      var or = (M) => {
        var D = jf(), re = R(D, !0);
        C(() => {
          D.disabled = r(L) || r(In) || r(De)?.busy || !r(Sa).length, x(re, r(De)?.busy && !r(De).only ? "Prüfung läuft …" : "Alle Updates prüfen");
        }), V("click", D, () => $n("")), v(M, D);
      };
      N(sr, (M) => {
        u() && M(or);
      });
    }
    m(y);
    var pr = f(y, 2);
    {
      var pe = (M) => {
        var D = Wf(), re = k(D);
        {
          var ge = (ie) => {
            var K = Kf(), fe = R(K);
            C(() => x(fe, `${r(Hr) ?? ""} ${r(Hr) === 1 ? "Container-Update" : "Container-Updates"}`)), V("click", K, () => {
              p(Z, "updates"), p(H, p(j, ""), !0);
            }), v(ie, K);
          };
          N(re, (ie) => {
            r(Hr) && ie(ge);
          });
        }
        var de = f(re);
        m(D), C((ie) => x(de, ` ${ie ?? ""}`), [
          () => r(De)?.last ? "Letzte Gesamtprüfung · " + Jn(r(De).last) : ""
        ]), v(M, D);
      };
      N(pr, (M) => {
        u() && (r(Hr) || r(De)?.last) && M(pe);
      });
    }
    var xe = f(pr, 2);
    {
      var et = (M) => {
        var D = ua(), re = R(D, !0);
        C(() => x(re, r(ae) || r(Qr) || r(De)?.error)), v(M, D);
      };
      N(xe, (M) => {
        (r(ae) || r(Qr) || r(De)?.error) && M(et);
      });
    }
    var kt = f(xe, 2);
    {
      var $t = (M) => {
        var D = Zf(), re = k(D), ge = k(re), de = f(ge, 2), ie = f(de, 2);
        m(re);
        var K = f(re, 2), fe = k(K), we = f(fe, 2), $ = f(we, 2);
        m(K), m(D), C(() => {
          ge.disabled = r(w), Q(ge, "aria-pressed", !r(A).mode || r(A).mode === "tiles"), de.disabled = r(w), Q(de, "aria-pressed", r(A).mode === "list"), ie.disabled = r(w), Q(ie, "aria-pressed", r(A).mode === "compact"), fe.disabled = r(w), Q(fe, "aria-pressed", !!r(A).cpu), we.disabled = r(w), Q(we, "aria-pressed", !!r(A).ram), $.disabled = r(w), Q($, "aria-pressed", !!r(A).network);
        }), V("click", ge, () => ir("tiles")), V("click", de, () => ir("list")), V("click", ie, () => ir("compact")), V("click", fe, () => Ct("cpu")), V("click", we, () => Ct("ram")), V("click", $, () => Ct("network")), v(M, D);
      };
      N(kt, (M) => {
        r(Nn) && M($t);
      });
    }
    var $e = f(kt, 2);
    {
      var Fe = (M) => {
        var D = Xf(), re = f(k(D), 2);
        Xe(re, 17, () => r(it), Tt, (ge, de) => {
          const ie = /* @__PURE__ */ Oe(() => bt(r(de).name));
          var K = Jf(), fe = k(K);
          let we;
          var $ = f(fe);
          m(K), C(() => {
            K.disabled = r(L), Q(K, "title", r(de).name), we = lr(fe, 1, "", null, we, { online: r(de).state === "running" }), x($, ` ${(r(ie).alias || r(de).name) ?? ""}`);
          }), V("click", K, () => Nr(r(de))), v(ge, K);
        }), m(D), v(M, D);
      };
      N($e, (M) => {
        r(it).length && !r(St) && M(Fe);
      });
    }
    var Pe = f($e, 2);
    {
      var tt = (M) => {
        var D = Qf(), re = R(D, !0);
        C(() => {
          D.disabled = r(w), x(re, r(An) ? "Alle aufklappen" : "Alle zuklappen");
        }), V("click", D, Na), v(M, D);
      };
      N(Pe, (M) => {
        r(A).folders.length > 1 && !r(St) && M(tt);
      });
    }
    var se = f(Pe, 2);
    let he;
    Xe(
      se,
      23,
      () => r(Fn),
      (M) => M.name,
      (M, D, re) => {
        var ge = oc(), de = Re(ge);
        {
          var ie = ($) => {
            var B = nc();
            let q;
            var X = k(B);
            {
              var P = (F) => {
                var S = ec(), I = Re(S), oe = f(I, 2), Ve = f(oe, 2);
                C(() => {
                  Q(I, "aria-label", "Verschieben Ordner " + r(D).name), oe.disabled = r(w) || r(re) === 0, Q(oe, "aria-label", "Ordner " + r(D).name + " nach oben"), Ve.disabled = r(w) || r(re) >= r(A).folders.length - 1, Q(Ve, "aria-label", "Ordner " + r(D).name + " nach unten");
                }), wn("dragstart", I, (ht) => Da(ht, "folder", r(D).name)), wn("dragend", I, _n), V("click", I, () => hn("folder", r(D).name)), V("click", oe, () => Sn(r(D).name, r(re) - 1)), V("click", Ve, () => Sn(r(D).name, r(re) + 1)), v(F, S);
              };
              N(X, (F) => {
                r(qt) && !r(St) && F(P);
              });
            }
            var J = f(X, 2), Ke = k(J), _t = k(Ke), pt = f(_t);
            {
              var Me = (F) => {
                var S = tc();
                C(() => Q(S, "src", "data:image/png;base64," + r(D).picture)), v(F, S);
              }, be = (F) => {
                var S = en();
                C(() => x(S, r(D).icon || "📁")), v(F, S);
              };
              N(pt, (F) => {
                r(D).picture ? F(Me) : F(be, -1);
              });
            }
            m(Ke);
            var dt = f(Ke), ne = f(dt), Ae = R(ne, !0), Jt = f(ne, 2);
            {
              var st = (F) => {
                var S = rc(), I = R(S);
                C(() => x(I, `${r(D).count ?? ""} ${r(D).count === 1 ? "Update" : "Updates"}`)), v(F, S);
              };
              N(Jt, (F) => {
                r(D).count && F(st);
              });
            }
            m(J);
            var nt = f(J, 2);
            m(B), la(B, (F, S) => Kn?.(F, S), () => ({ folder: r(D).name })), C(() => {
              q = lr(B, 1, "groupbar", null, q, { target: r(_e) === "folder:" + r(D).name }), J.disabled = r(w) || r(St), Q(J, "aria-expanded", !r(D).closed || r(St)), x(_t, `${r(D).closed && !r(St) ? "▸" : "▾"} `), x(dt, ` ${r(D).name ?? ""} `), x(Ae, r(D).list.length), nt.disabled = r(w), Q(nt, "aria-label", "Ordner bearbeiten " + r(D).name);
            }), V("click", J, () => fi(r(D).name)), V("click", nt, () => hn("folder", r(D).name)), v($, B);
          }, K = ($) => {
            var B = ac();
            let q;
            var X = f(k(B)), P = R(X, !0);
            m(B), la(B, (J, Ke) => Kn?.(J, Ke), () => ({ folder: "" })), C(() => {
              q = lr(B, 1, "groupbar", null, q, { target: r(_e) === "folder:" }), x(P, r(D).list.length);
            }), v($, B);
          };
          N(de, ($) => {
            r(D).name ? $(ie) : r(A).folders.length && $(K, 1);
          });
        }
        var fe = f(de, 2);
        {
          var we = ($) => {
            var B = sa(), q = Re(B);
            {
              var X = (J) => {
                var Ke = ic(), _t = k(Ke);
                a(_t, () => r(D).list), m(Ke), v(J, Ke);
              }, P = (J) => {
                var Ke = sc();
                v(J, Ke);
              };
              N(q, (J) => {
                r(D).list.length ? J(X) : J(P, -1);
              });
            }
            v($, B);
          };
          N(fe, ($) => {
            (!r(D).closed || r(St)) && $(we);
          });
        }
        v(M, ge);
      },
      (M) => {
        var D = Ni(), re = k(D);
        {
          var ge = (ie) => {
            var K = lc(), fe = f(Re(K));
            V("click", fe, () => p(H, p(j, p(Z, ""), !0), !0)), v(ie, K);
          }, de = (ie) => {
            var K = en("Keine Container vorhanden.");
            v(ie, K);
          };
          N(re, (ie) => {
            r(St) ? ie(ge) : ie(de, -1);
          });
        }
        m(D), v(M, D);
      }
    ), m(se);
    var Ue = f(se, 2);
    {
      var rt = (M) => {
        var D = bc(), re = k(D), ge = k(re), de = R(ge, !0), ie = f(ge, 2);
        {
          var K = (F) => {
            var S = dc(), I = Re(S), oe = f(k(I));
            hr(oe), m(I);
            var Ve = f(I, 2);
            {
              var ht = (Ne) => {
                var ee = uc();
                Xe(ee, 21, () => T, Tt, (le, ye) => {
                  var ke = Di(), ze = R(ke);
                  C(() => x(ze, `${r(ye)[1] ?? ""} ${r(ye)[0] ?? ""}`)), V("click", ke, () => {
                    p(Je, r(ye)[0], !0), p(ve, r(ye)[1], !0), p(Gt, "");
                  }), v(le, ke);
                }), m(ee), v(Ne, ee);
              };
              N(Ve, (Ne) => {
                r(Be) || Ne(ht);
              });
            }
            Dr(oe, () => r(Je), (Ne) => p(Je, Ne)), v(F, S);
          }, fe = (F) => {
            var S = fc(), I = Re(S), oe = R(I), Ve = f(I, 2), ht = f(k(Ve));
            hr(ht), m(Ve);
            var Ne = f(Ve, 2), ee = f(k(Ne)), le = k(ee);
            le.value = le.__value = "";
            var ye = f(le);
            Xe(ye, 17, () => r(A).folders, Tt, (me, Le) => {
              var ft = Gs(), Xt = R(ft), En = {};
              C(() => {
                x(Xt, `${r(Le).icon ?? ""} ${r(Le).name ?? ""}`), En !== (En = r(Le).name) && (ft.value = (ft.__value = En) ?? "");
              }), v(me, ft);
            }), m(ee), La(ee), m(Ne);
            var ke = f(Ne, 2), ze = f(k(ke));
            hr(ze), m(ke);
            var Te = f(ke, 2);
            Xe(Te, 21, () => r(pn).slice(0, 12), Tt, (me, Le) => {
              var ft = Di(), Xt = R(ft, !0);
              C(() => x(Xt, r(Le))), V("click", ft, () => p(gt, r(gt) ? r(gt) + ", " + r(Le) : r(Le), !0)), v(me, ft);
            }), m(Te), C(() => {
              x(oe, `Docker-Name · ${r(Be) ?? ""}`), Q(ht, "placeholder", r(Be));
            }), Dr(ht, () => r(Je), (me) => p(Je, me)), Ba(ee, () => r(Rt), (me) => p(Rt, me)), Dr(ze, () => r(gt), (me) => p(gt, me)), v(F, S);
          };
          N(ie, (F) => {
            r(We) === "folder" ? F(K) : F(fe, -1);
          });
        }
        var we = f(ie, 2), $ = f(k(we));
        m(we);
        var B = f(we, 2);
        {
          var q = (F) => {
            var S = cc(), I = k(S), oe = f(I);
            m(S), C(() => Q(I, "src", "data:image/png;base64," + r(Gt))), V("click", oe, () => p(Gt, "")), v(F, S);
          };
          N(B, (F) => {
            r(Gt) && F(q);
          });
        }
        var X = f(B, 2), P = f(k(X));
        hr(P), m(X);
        var J = f(X, 2);
        Xe(J, 21, () => O, Tt, (F, S) => {
          var I = Di(), oe = R(I, !0);
          C(() => {
            Q(I, "aria-pressed", r(ve) === r(S)), x(oe, r(S));
          }), V("click", I, () => {
            p(Gt, ""), p(ve, r(ve) === r(S) ? "" : r(S), !0);
          }), v(F, I);
        }), m(J);
        var Ke = f(J, 2);
        {
          var _t = (F) => {
            var S = hc(), I = k(S), oe = R(I), Ve = f(I, 2);
            {
              var ht = (ee) => {
                var le = vc();
                hr(le), Dr(le, () => r(Yr), (ye) => p(Yr, ye)), v(ee, le);
              };
              N(Ve, (ee) => {
                r(Bt).length > 8 && ee(ht);
              });
            }
            var Ne = f(Ve, 2);
            Xe(Ne, 21, () => r(Bt).filter((ee) => [ee.name, bt(ee.name).alias].join(" ").toLowerCase().includes(r(Yr).trim().toLowerCase())), (ee) => ee.name, (ee, le) => {
              const ye = /* @__PURE__ */ Oe(() => bt(r(le).name));
              var ke = pc(), ze = k(ke);
              hr(ze);
              var Te, me = f(ze, 2), Le = k(me, !0), ft = f(Le);
              {
                var Xt = (jr) => {
                  var aa = en();
                  C(() => x(aa, `· ${r(le).name ?? ""}`)), v(jr, aa);
                };
                N(ft, (jr) => {
                  r(ye).alias && jr(Xt);
                });
              }
              var En = f(ft);
              {
                var al = (jr) => {
                  var aa = _c(), il = R(aa);
                  C(() => x(il, `aus ${r(ye).folder ?? ""} verschieben`)), v(jr, aa);
                };
                N(En, (jr) => {
                  r(ye).folder && r(ye).folder !== r(Be) && jr(al);
                });
              }
              m(me), m(ke), C(() => {
                Te !== (Te = r(le).name) && (ze.value = (ze.__value = Te) ?? ""), x(Le, r(ye).alias || r(le).name);
              }), id(
                n,
                [],
                ze,
                () => (r(le).name, r(cr)),
                (jr) => p(cr, jr)
              ), v(ee, ke);
            }), m(Ne), m(S), C(() => x(oe, `Container im Ordner (${r(cr).length ?? ""})`)), v(F, S);
          };
          N(Ke, (F) => {
            r(We) === "folder" && r(Bt).length && F(_t);
          });
        }
        var pt = f(Ke, 2);
        {
          var Me = (F) => {
            var S = ua(), I = R(S, !0);
            C(() => x(I, r(at))), v(F, S);
          };
          N(pt, (F) => {
            r(at) && F(Me);
          });
        }
        var be = f(pt, 2);
        {
          var dt = (F) => {
            var S = gc();
            v(F, S);
          };
          N(be, (F) => {
            r(Be) && r(We) === "folder" && F(dt);
          });
        }
        var ne = f(be, 2), Ae = k(ne);
        {
          var Jt = (F) => {
            var S = mc(), I = R(S, !0);
            C(() => {
              S.disabled = r(w) || r(kr), x(I, r(We) === "card" ? "Zurücksetzen" : "Ordner auflösen");
            }), V("click", S, () => Wn(!0)), v(F, S);
          };
          N(Ae, (F) => {
            r(Be) && F(Jt);
          });
        }
        var st = f(Ae, 2), nt = f(st, 2);
        m(ne), m(re), m(D), la(D, (F) => ci?.(F)), C(() => {
          x(de, r(We) === "card" ? "Anzeige anpassen" : r(Be) ? "Ordner bearbeiten" : "Ordner erstellen"), $.disabled = r(w) || r(kr), st.disabled = r(w) || r(kr), nt.disabled = r(w) || r(kr);
        }), wn("cancel", D, (F) => {
          r(w) || r(kr) ? F.preventDefault() : p(We, "");
        }), wn("submit", re, (F) => {
          F.preventDefault(), Wn();
        }), V("change", $, (F) => Dn(F.currentTarget.files?.[0])), V("input", P, () => p(Gt, "")), Dr(P, () => r(ve), (F) => p(ve, F)), V("click", st, () => p(We, "")), v(M, D);
      };
      N(Ue, (M) => {
        r(We) && M(rt);
      });
    }
    C(
      (M, D) => {
        x(ut, `Alle (${r(Bt).length ?? ""})`), x(Ot, `Laufend (${M ?? ""})`), x(wt, `Favoriten (${D ?? ""})`), x(Ye, `Updates (${r(Hr) ?? ""})`), he = lr(se, 1, "", null, he, {
          compact: r(A).mode === "compact",
          listing: r(A).mode === "list",
          sorting: r(qt) && !r(St)
        });
      },
      [
        () => r(Bt).filter((M) => M.state === "running").length,
        () => r(Bt).filter((M) => bt(M.name).favorite).length
      ]
    ), Dr(Y, () => r(H), (M) => p(H, M)), Ba(U, () => r(Z), (M) => p(Z, M)), v(_, E);
  };
  let s = mr(t, "layout"), o = mr(t, "networkAction"), l = mr(t, "manageList"), d = mr(t, "containerAction"), u = mr(t, "updateCheck"), c = mr(t, "apiBase", 7, "/api/v1/plugins/docker"), b = mr(t, "view", 7, "operation");
  const T = [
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
  ], O = [
    ...T.map((_) => _[1]),
    "📁",
    "🎧",
    "📷",
    "💬",
    "🔒",
    "🎮",
    "⚡",
    "📚"
  ];
  let A = /* @__PURE__ */ z(er({ revision: 0, folders: [], cards: {} })), te = /* @__PURE__ */ z(!1), w = /* @__PURE__ */ z(!1), ae = /* @__PURE__ */ z(""), H = /* @__PURE__ */ z(""), Z = /* @__PURE__ */ z(""), j = /* @__PURE__ */ z(""), We = /* @__PURE__ */ z(""), Be = /* @__PURE__ */ z(""), Je = /* @__PURE__ */ z(""), ve = /* @__PURE__ */ z(""), Rt = /* @__PURE__ */ z(""), gt = /* @__PURE__ */ z(""), at = /* @__PURE__ */ z(""), ar = /* @__PURE__ */ z(""), ot = /* @__PURE__ */ z(void 0), Ht = /* @__PURE__ */ z(""), cr = /* @__PURE__ */ z(er([])), Yr = /* @__PURE__ */ z("");
  const An = /* @__PURE__ */ Oe(() => r(A).folders.length > 0 && r(A).folders.every((_) => _.closed));
  function Na() {
    const _ = Tr();
    for (const E of _.folders) E.closed = !r(An);
    Rr(_);
  }
  let wr = /* @__PURE__ */ z(!1), yr = /* @__PURE__ */ z("");
  Wr(() => {
    const _ = s();
    if (!_ || b() === "settings") return;
    let E = !0;
    return _().then((y) => {
      E && (p(A, y, !0), p(te, !0));
    }).catch(() => {
      E && p(ae, "Persönliche Ansicht nicht verfügbar. Bitte Seite neu laden.");
    }), () => {
      E = !1;
    };
  });
  function bt(_) {
    return Object.hasOwn(r(A).cards, _) ? r(A).cards[_] : { alias: "", icon: "", tags: [], folder: "" };
  }
  let Ur = /* @__PURE__ */ z(er([]));
  const Bt = /* @__PURE__ */ Oe(() => r(Ur).filter((_) => !_.backup));
  let Gt = /* @__PURE__ */ z(""), kr = /* @__PURE__ */ z(!1), qt = /* @__PURE__ */ z(!1), Nn = /* @__PURE__ */ z(!1), G = /* @__PURE__ */ z(void 0), _e = /* @__PURE__ */ z("");
  const it = /* @__PURE__ */ Oe(() => r(Bt).filter((_) => bt(_.name).pinned).sort((_, E) => Vs(r(A), _.name, E.name))), Qe = /* @__PURE__ */ Oe(() => !!(r(A).cpu || r(A).ram || r(A).network));
  let Dt = /* @__PURE__ */ z(er({}));
  const cn = /* @__PURE__ */ Oe(() => Kd(c(), (_, E) => r(Dt)[_] = E, Wt));
  Wr(() => {
    const _ = r(cn);
    return () => _.close();
  });
  function qn(_, E) {
    const y = r(cn), Y = new IntersectionObserver(([U]) => U.isIntersecting ? y.show(E) : y.hide(E));
    return Y.observe(_), {
      destroy() {
        Y.disconnect(), y.hide(E), delete r(Dt)[E];
      }
    };
  }
  async function Dn(_) {
    if (!(!_ || r(kr))) {
      p(kr, !0), p(at, "");
      try {
        p(Gt, await qd(_), !0), p(ve, "");
      } catch (E) {
        p(at, E instanceof Error ? E.message : "Bild nicht lesbar.", !0);
      } finally {
        p(kr, !1);
      }
    }
  }
  function Ct(_) {
    const E = Tr();
    E[_] = !E[_], Rr(E);
  }
  function ir(_) {
    const E = Tr();
    E.mode = _, Rr(E);
  }
  function vn(_, E) {
    const y = Tr(), Y = ji(y, _);
    Y[E] = !Y[E], Rr(y);
  }
  function jn(_, E, y) {
    const Y = Tr(), U = r(Fn).find((g) => g.name === E)?.list.map((g) => g.name) ?? [];
    Hd(Y, _, E, U, y), Rr(Y);
  }
  function Sn(_, E) {
    const y = Tr(), Y = y.folders.find((U) => U.name === _);
    Y && (y.folders = nl(y.folders, Y, E), Rr(y));
  }
  function Da(_, E, y) {
    if (!r(qt) || r(St) || r(w) || !_.dataTransfer) {
      _.preventDefault();
      return;
    }
    _.dataTransfer.effectAllowed = "move", _.dataTransfer.setData("text/plain", y), p(G, { kind: E, name: y }, !0);
  }
  function _n() {
    p(G, void 0), p(_e, "");
  }
  function Kn(_, E) {
    let y = E;
    const Y = () => y.name ? "card:" + y.name : "folder:" + y.folder;
    function U() {
      return r(G) && !r(w) && !r(St) && r(qt) && (r(G).kind === "card" || !y.name && y.folder);
    }
    function g(Ot) {
      U() && (Ot.preventDefault(), p(_e, Y(), !0));
    }
    function ut() {
      r(_e) === Y() && p(_e, "");
    }
    function Ee(Ot) {
      if (!U() || !r(G)) return;
      Ot.preventDefault();
      const { kind: It, name: mt } = r(G);
      if (_n(), It === "folder") Sn(mt, r(A).folders.findIndex((wt) => wt.name === y.folder));
      else if (mt !== y.name) {
        const wt = r(Fn).find((Se) => Se.name === y.folder)?.list ?? [];
        jn(mt, y.folder, y.name ? wt.findIndex((Se) => Se.name === y.name) : wt.length);
      }
    }
    return _.addEventListener("dragover", g), _.addEventListener("dragleave", ut), _.addEventListener("drop", Ee), {
      update(Ot) {
        y = Ot;
      },
      destroy() {
        _.removeEventListener("dragover", g), _.removeEventListener("dragleave", ut), _.removeEventListener("drop", Ee);
      }
    };
  }
  const pn = /* @__PURE__ */ Oe(() => [...new Set(r(Bt).flatMap((_) => bt(_.name).tags))].sort()), St = /* @__PURE__ */ Oe(() => !!(r(H).trim() || r(Z) || r(j))), Fn = /* @__PURE__ */ Oe(() => {
    const _ = /* @__PURE__ */ new Map();
    for (const E of r(Bt)) {
      const y = bt(E.name);
      r(Z) === "favorites" && !y.favorite || r(Z) === "updates" && !mn(r(De)?.results[E.idFull]) || r(Z) === "running" && E.state !== "running" || r(Z) === "other" && E.state === "running" || r(j) && !y.tags.includes(r(j)) || [E.name, E.image, y.alias, y.folder, ...y.tags].join(" ").toLowerCase().includes(r(H).trim().toLowerCase()) && (_.has(y.folder) || _.set(y.folder, []), _.get(y.folder).push(E));
    }
    return [
      ...r(A).folders,
      { name: "", icon: "", closed: !1 }
    ].map((E) => {
      const y = _.get(E.name) ?? [];
      return y.sort((Y, U) => Vs(r(A), Y.name, U.name)), {
        ...E,
        list: y,
        count: y.filter((Y) => mn(r(De)?.results[Y.idFull])).length
      };
    }).filter((E) => E.list.length || !r(St) && (E.name || r(qt)));
  });
  function hn(_, E = "") {
    const y = bt(E), Y = r(A).folders.find((U) => U.name === E);
    p(Be, E, !0), p(We, _, !0), p(at, ""), p(Yr, ""), p(
      cr,
      E && _ === "folder" ? r(Bt).filter((U) => bt(U.name).folder === E).map((U) => U.name) : [],
      !0
    ), p(Je, _ === "card" ? y.alias : E, !0), p(ve, _ === "card" ? y.icon : Y?.icon ?? "", !0), p(Gt, (_ === "card" ? y.picture : Y?.picture) ?? "", !0), p(gt, y.tags.join(", "), !0), p(Rt, y.folder, !0);
  }
  function Tr() {
    return structuredClone(Il(r(A)));
  }
  async function Rr(_) {
    if (!(!s() || r(w))) {
      p(w, !0);
      try {
        if (new Blob([JSON.stringify(_)]).size > 2 * 1024 * 1024) throw Error("Ansicht zu groß. Bitte weniger eigene Bilder verwenden.");
        p(A, await s()(_), !0), p(We, ""), p(ae, ""), r(j) && !r(pn).includes(r(j)) && p(j, "");
      } catch (E) {
        const y = E instanceof Error ? E.message : "Speichern fehlgeschlagen.";
        r(We) ? p(at, y, !0) : p(ae, y, !0);
      } finally {
        p(w, !1);
      }
    }
  }
  function Wn(_ = !1) {
    const E = Tr(), y = r(Je).trim();
    if (r(We) === "folder") {
      if (!_ && (!y || E.folders.some((U) => U.name !== r(Be) && U.name.toLowerCase() === y.toLowerCase()))) {
        p(at, "Bitte einen freien Ordnernamen wählen.");
        return;
      }
      const Y = E.folders.findIndex((U) => U.name === r(Be));
      if (Y < 0) E.folders.push({
        name: y,
        picture: r(Gt),
        icon: r(ve).trim(),
        closed: !1
      });
      else {
        _ ? E.folders.splice(Y, 1) : E.folders[Y] = {
          ...E.folders[Y],
          name: y,
          picture: r(Gt),
          icon: r(ve).trim()
        };
        for (const U of Object.values(E.cards)) U.folder === r(Be) && (U.folder = _ ? "" : y, _ && delete U.rank);
      }
      if (!_) for (const U of r(Bt)) {
        const g = bt(U.name);
        r(cr).includes(U.name) ? E.cards[U.name] = {
          ...g,
          folder: y,
          rank: g.folder === r(Be) && r(Be) ? g.rank : void 0
        } : r(Be) && g.folder === r(Be) && (E.cards[U.name].folder = "", delete E.cards[U.name].rank);
      }
    } else {
      const Y = [
        ...new Set(r(gt).split(",").map((U) => U.trim()).filter(Boolean))
      ];
      if (Y.length > 12 || Y.some((U) => U.length > 32)) {
        p(at, "Maximal zwölf Tags mit je 32 Zeichen.");
        return;
      }
      _ ? delete E.cards[r(Be)] : E.cards[r(Be)] = {
        ...bt(r(Be)),
        rank: r(Rt) === bt(r(Be)).folder ? bt(r(Be)).rank : void 0,
        alias: y,
        folder: r(Rt),
        picture: r(Gt),
        icon: r(ve).trim(),
        tags: Y
      };
    }
    Rr(E);
  }
  function fi(_) {
    const E = Tr(), y = E.folders.find((Y) => Y.name === _);
    y && (y.closed = !y.closed, Rr(E));
  }
  async function On(_) {
    if (!o() || r(L)) return;
    p(L, !0), p(Ze, p(qe, ""), !0);
    const E = _?.name ?? "nx-" + r(ar).trim();
    try {
      await o()(_ ? {
        action: "remove",
        name: E,
        id: _.idFull,
        confirm: r(Ht)
      } : { action: "create", name: E }), p(qe, E + (_ ? " entfernt." : " erstellt.")), p(ar, p(Ht, ""), !0), p(ot, void 0), Sr(Cr);
    } catch (y) {
      p(Ze, y instanceof Error ? y.message : "Netzwerk konnte nicht geändert werden.", !0);
    } finally {
      p(L, !1);
    }
  }
  function ci(_) {
    _.showModal();
  }
  let De = /* @__PURE__ */ z(void 0), In = /* @__PURE__ */ z(!1), Qr = /* @__PURE__ */ z(""), gn = 0, Zn;
  const Sa = /* @__PURE__ */ Oe(() => r(Ur).filter((_) => _.managed && !_.backup)), Hr = /* @__PURE__ */ Oe(() => r(Sa).filter((_) => mn(r(De)?.results[_.idFull])).length);
  function mn(_) {
    return !!_?.latest && _.latest !== _.installed;
  }
  function Jn(_) {
    return new Date(_ * 1e3).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" });
  }
  async function $n(_) {
    if (!u()) return;
    clearTimeout(Zn);
    const E = ++gn;
    p(In, _ !== void 0);
    try {
      const y = await u()(_);
      if (E !== gn) return;
      r(De)?.installing && !y.installing && Sr(Cr), p(De, y, !0), p(Qr, "");
    } catch (y) {
      E === gn && (p(Qr, y instanceof Error ? y.message : "Prüfung fehlgeschlagen.", !0), p(De, void 0));
    } finally {
      E === gn && (p(In, !1), Zn = setTimeout(() => {
        $n();
      }, r(De)?.busy || r(De)?.installing ? 1200 : 3e4));
    }
  }
  Wr(() => {
    if (r(Cr), u() && r(At) === "containers" && !r(Gr))
      return $n(), () => {
        gn++, clearTimeout(Zn);
      };
  });
  let jt = /* @__PURE__ */ z(null);
  const Xn = [
    { id: "containers", label: "Container" },
    { id: "backups", label: "Sicherungen" },
    { id: "images", label: "Images" },
    { id: "networks", label: "Netzwerke" },
    { id: "volumes", label: "Volumes" }
  ];
  let At = /* @__PURE__ */ z("containers"), Gr = /* @__PURE__ */ z(null), Kt = /* @__PURE__ */ z("loading"), Mn = /* @__PURE__ */ z(""), Cr = /* @__PURE__ */ z(0), vr = /* @__PURE__ */ z(!1);
  const Qn = /* @__PURE__ */ new Set();
  let qr = /* @__PURE__ */ z(null), zt = /* @__PURE__ */ z(void 0), bn = /* @__PURE__ */ z(""), W = /* @__PURE__ */ z(""), L = /* @__PURE__ */ z(!1), Ze = /* @__PURE__ */ z(""), qe = /* @__PURE__ */ z("");
  const Nt = {
    stop: "Stoppen",
    restart: "Neu starten",
    remove: "Entfernen",
    discard: "Sicherung entfernen",
    restore: "Wiederherstellen"
  };
  function lt(_, E) {
    p(Ze, p(qe, p(bn, ""), !0), !0), p(W, _.original || "recovered-" + _.idFull.slice(0, 12), !0), p(
      zt,
      {
        id: _.idFull,
        action: E,
        current: r(Ur).find((y) => y.name === _.original)
      },
      !0
    );
  }
  async function je(_, E) {
    if (!d() || r(L)) return;
    p(Ze, p(qe, ""), !0), p(L, !0);
    const y = { id: _.idFull, name: _.name, state: _.state, action: E };
    E !== "start" && E !== "edit" && E !== "update" && (y.confirm = E === "remove" || E === "discard" ? r(bn) : _.name), E === "restore" && (y.target = r(W), r(zt)?.current && (y.current = r(zt).current.idFull, y.currentState = r(zt).current.state));
    try {
      await d()(y), p(zt, void 0), E !== "edit" && E !== "update" && (p(
        qe,
        E === "restore" ? "Wiederhergestellt als " + r(W) + "." : _.name + " · Aktion ausgeführt.",
        !0
      ), Sr(Cr));
    } catch (Y) {
      p(Ze, Y instanceof Error ? Y.message : "Aktion fehlgeschlagen.", !0);
    } finally {
      p(L, !1);
    }
  }
  let Et = /* @__PURE__ */ z(er([])), xt = /* @__PURE__ */ z(er([])), Ft = /* @__PURE__ */ z(er([]));
  Wr(() => {
    const _ = b() === "settings" ? "settings" : r(At), E = c();
    r(Cr);
    const y = new AbortController();
    return Qn.has(_) ? p(vr, !0) : p(Kt, "loading"), p(Mn, ""), (async () => {
      try {
        _ === "settings" ? (p(jt, await Fr(E, "/status", y.signal), !0), p(
          qr,
          r(jt).reachable ? await Fr(E, "/info", y.signal).catch(() => null) : null,
          !0
        )) : _ === "containers" || _ === "backups" ? p(Ur, await Fr(E, "/containers", y.signal) ?? [], !0) : _ === "images" ? p(Et, await Fr(E, "/images", y.signal) ?? [], !0) : _ === "networks" ? p(xt, await Fr(E, "/networks", y.signal) ?? [], !0) : p(Ft, await Fr(E, "/volumes", y.signal) ?? [], !0), Qn.add(_), p(Kt, "ready"), p(vr, !1);
      } catch (Y) {
        if (y.signal.aborted) return;
        p(vr, !1), Y instanceof Zr && Y.status === 401 && Wt(), p(Mn, Y instanceof Zr ? Y.message : "Die Daten konnten nicht geladen werden.", !0), p(Kt, "error");
      }
    })(), () => y.abort();
  });
  function Wt() {
    t.$$host.dispatchEvent(new CustomEvent(dd, { bubbles: !0, composed: !0 }));
  }
  let _r = /* @__PURE__ */ z(null);
  function Ar(_) {
    p(wr, !1), p(zt, void 0), p(qe, p(Ze, ""), !0), p(ot, void 0), p(Ht, ""), p(At, _, !0);
  }
  function Nr(_) {
    p(Gr, _.idFull || _.id, !0), p(_r, r(Gr), !0);
  }
  function ea() {
    p(Gr, null);
  }
  Wr(() => {
    if (r(Gr) !== null || r(_r) === null || r(Kt) !== "ready") return;
    const _ = r(_r), E = t.$$host.shadowRoot, y = Array.from(E?.querySelectorAll("button[data-id]") ?? []).find((Y) => Y.dataset.id === _);
    y && (y.focus(), p(_r, null));
  });
  var Fa = {
    get layout() {
      return s();
    },
    set layout(_) {
      s(_), Qt();
    },
    get networkAction() {
      return o();
    },
    set networkAction(_) {
      o(_), Qt();
    },
    get manageList() {
      return l();
    },
    set manageList(_) {
      l(_), Qt();
    },
    get containerAction() {
      return d();
    },
    set containerAction(_) {
      d(_), Qt();
    },
    get updateCheck() {
      return u();
    },
    set updateCheck(_) {
      u(_), Qt();
    },
    get apiBase() {
      return c();
    },
    set apiBase(_ = "/api/v1/plugins/docker") {
      c(_), Qt();
    },
    get view() {
      return b();
    },
    set view(_ = "operation") {
      b(_), Qt();
    }
  }, ta = sa(), ra = Re(ta);
  {
    var vi = (_) => {
      var E = kc(), y = Re(E), Y = k(y), U = f(k(Y), 2), g = R(U, !0);
      m(Y);
      var ut = f(Y, 2);
      {
        var Ee = (Se) => {
          var Ye = xc();
          v(Se, Ye);
        }, Ot = (Se) => {
          var Ye = ua(), yt = R(Ye, !0);
          C(() => x(yt, r(Mn))), v(Se, Ye);
        }, It = (Se) => {
          var Ye = wc(), yt = f(k(Ye), 2), Pt = k(yt);
          let Zt;
          var Vt = R(Pt, !0);
          m(yt);
          var sr = f(yt, 3), or = R(sr, !0), pr = f(sr, 3), pe = R(pr, !0), xe = f(pr, 3), et = R(xe, !0);
          m(Ye), C(() => {
            Zt = lr(Pt, 1, "badge", null, Zt, { ok: r(jt).reachable, warn: !r(jt).reachable }), x(Vt, r(jt).reachable ? "Erreichbar" : "Nicht erreichbar"), x(or, r(jt).engineVersion || "Unbekannt"), x(pe, r(jt).socket), x(et, r(jt).pluginVersion || "Unbekannt");
          }), v(Se, Ye);
        };
        N(ut, (Se) => {
          r(Kt) === "loading" ? Se(Ee) : r(Kt) === "error" ? Se(Ot, 1) : r(jt) && Se(It, 2);
        });
      }
      m(y);
      var mt = f(y, 2);
      {
        var wt = (Se) => {
          var Ye = yc(), yt = f(k(Ye), 2), Pt = f(k(yt)), Zt = R(Pt, !0), Vt = f(Pt, 3), sr = R(Vt, !0), or = f(Vt, 3), pr = R(or, !0), pe = f(or, 3), xe = R(pe, !0), et = f(pe, 3), kt = R(et, !0);
          m(yt), m(Ye), C(() => {
            x(Zt, r(qr).name), x(sr, r(qr).version), x(pr, r(qr).storageDriver), x(xe, r(qr).rootDir), x(kt, r(qr).containers.total);
          }), v(Se, Ye);
        };
        N(mt, (Se) => {
          r(qr) && Se(wt);
        });
      }
      C(() => {
        Q(y, "aria-busy", r(vr)), U.disabled = r(vr) || r(Kt) === "loading", x(g, r(vr) ? "Aktualisiert …" : r(Kt) === "error" ? "Erneut versuchen" : "Aktualisieren");
      }), V("click", U, () => Sr(Cr)), v(_, E);
    }, _i = (_) => {
      rl(_, {
        get apiBase() {
          return c();
        },
        get id() {
          return r(Gr);
        },
        onback: ea,
        onunauthorized: Wt
      });
    }, na = (_) => {
      var E = Jc(), y = Re(E), Y = k(y), U = k(Y);
      let g;
      var ut = f(U, 2);
      let Ee;
      var Ot = R(ut), It = f(ut, 2);
      {
        var mt = (pe) => {
          var xe = Cc(), et = k(xe);
          Xe(et, 17, () => Xn.slice(1), Tt, ($e, Fe) => {
            var Pe = Tc(), tt = R(Pe, !0);
            C(() => {
              Pe.disabled = r(L), x(tt, r(Fe).label);
            }), V("click", Pe, () => Ar(r(Fe).id)), v($e, Pe);
          });
          var kt = f(et, 2);
          {
            var $t = ($e) => {
              var Fe = Rc();
              V("click", Fe, () => l()?.()), v($e, Fe);
            };
            N(kt, ($e) => {
              l() && $e($t);
            });
          }
          m(xe), v(pe, xe);
        };
        N(It, (pe) => {
          r(wr) && pe(mt);
        });
      }
      m(Y);
      var wt = f(Y, 2), Se = R(wt, !0);
      m(y);
      var Ye = f(y, 2), yt = k(Ye);
      {
        var Pt = (pe) => {
          var xe = Ac();
          v(pe, xe);
        }, Zt = (pe) => {
          var xe = Nc(), et = k(xe), kt = R(et, !0), $t = f(et, 2);
          m(xe), C(() => x(kt, r(Mn))), V("click", $t, () => Sr(Cr)), v(pe, xe);
        }, Vt = (pe) => {
          var xe = Hs(), et = Re(xe);
          {
            var kt = (se) => {
              var he = ua(), Ue = R(he, !0);
              C(() => x(Ue, r(Ze))), v(se, he);
            };
            N(et, (se) => {
              r(Ze) && se(kt);
            });
          }
          var $t = f(et, 2);
          {
            var $e = (se) => {
              var he = Dc(), Ue = R(he, !0);
              C(() => x(Ue, r(qe))), v(se, he);
            };
            N($t, (se) => {
              r(qe) && se($e);
            });
          }
          var Fe = f($t, 2);
          {
            var Pe = (se) => {
              var he = Sc(), Ue = f(Re(he), 2);
              {
                let rt = /* @__PURE__ */ Oe(() => r(Ur).filter((M) => M.backup));
                a(Ue, () => r(rt));
              }
              v(se, he);
            }, tt = (se) => {
              i(se);
            };
            N(Fe, (se) => {
              r(At) === "backups" ? se(Pe) : se(tt, -1);
            });
          }
          v(pe, xe);
        }, sr = (pe) => {
          var xe = Ni(), et = k(xe);
          {
            var kt = ($e) => {
              var Fe = Fc();
              v($e, Fe);
            }, $t = ($e) => {
              var Fe = zc(), Pe = k(Fe), tt = f(k(Pe));
              Xe(tt, 21, () => r(Et), (se) => se.idFull || se.id, (se, he) => {
                var Ue = Mc(), rt = k(Ue), M = k(rt);
                {
                  var D = (P) => {
                    var J = sa(), Ke = Re(J);
                    Xe(Ke, 17, () => r(he).tags ?? [], Tt, (_t, pt, Me, be) => {
                      var dt = Ci(), ne = R(dt, !0);
                      C(() => x(ne, r(pt))), v(_t, dt);
                    }), v(P, J);
                  }, re = (P) => {
                    var J = Oc();
                    v(P, J);
                  };
                  N(M, (P) => {
                    (r(he).tags ?? []).length > 0 ? P(D) : P(re, -1);
                  });
                }
                var ge = f(M), de = R(ge, !0);
                m(rt);
                var ie = f(rt), K = R(ie, !0), fe = f(ie), we = R(fe, !0), $ = f(fe), B = k($);
                {
                  var q = (P) => {
                    var J = Ic();
                    v(P, J);
                  }, X = (P) => {
                    var J = $c();
                    v(P, J);
                  };
                  N(B, (P) => {
                    r(he).inUse ? P(q) : P(X, -1);
                  });
                }
                m($), m(Ue), C(
                  (P, J) => {
                    x(de, r(he).id), x(K, P), x(we, J);
                  },
                  [
                    () => Or(r(he).sizeBytes),
                    () => Ya(r(he).created)
                  ]
                ), v(se, Ue);
              }), m(tt), m(Pe), m(Fe), v($e, Fe);
            };
            N(et, ($e) => {
              r(Et).length === 0 ? $e(kt) : $e($t, -1);
            });
          }
          m(xe), v(pe, xe);
        }, or = (pe) => {
          var xe = jc(), et = k(xe);
          {
            var kt = (Pe) => {
              var tt = Pc(), se = f(Re(tt), 4), he = k(se), Ue = f(k(he));
              hr(Ue), Q(Ue, "pattern", "[a-z0-9][a-z0-9_\\-]{0,43}"), m(he);
              var rt = f(he, 2);
              m(se);
              var M = f(se, 2);
              {
                var D = (K) => {
                  var fe = Lc(), we = k(fe), $ = k(we), B = f($);
                  hr(B), m(we);
                  var q = f(we, 2), X = f(q, 2);
                  m(fe), C(() => {
                    x($, `Zum Entfernen ${r(ot).name ?? ""} eingeben`), q.disabled = r(L), X.disabled = r(L) || r(Ht) !== r(ot).name;
                  }), Dr(B, () => r(Ht), (P) => p(Ht, P)), V("click", q, () => p(ot, void 0)), V("click", X, () => On(r(ot))), v(K, fe);
                };
                N(M, (K) => {
                  r(ot) && K(D);
                });
              }
              var re = f(M, 2);
              {
                var ge = (K) => {
                  var fe = ua(), we = R(fe, !0);
                  C(() => x(we, r(Ze))), v(K, fe);
                };
                N(re, (K) => {
                  r(Ze) && K(ge);
                });
              }
              var de = f(re, 2);
              {
                var ie = (K) => {
                  var fe = Bc(), we = R(fe, !0);
                  C(() => x(we, r(qe))), v(K, fe);
                };
                N(de, (K) => {
                  r(qe) && K(ie);
                });
              }
              C((K) => rt.disabled = K, [() => r(L) || !r(ar).trim()]), wn("submit", se, (K) => {
                K.preventDefault(), On();
              }), Dr(Ue, () => r(ar), (K) => p(ar, K)), v(Pe, tt);
            };
            N(et, (Pe) => {
              o() && Pe(kt);
            });
          }
          var $t = f(et, 2);
          {
            var $e = (Pe) => {
              var tt = Vc();
              v(Pe, tt);
            }, Fe = (Pe) => {
              var tt = qc(), se = k(tt), he = f(k(se));
              Xe(he, 21, () => r(xt), (Ue) => Ue.idFull || Ue.id, (Ue, rt) => {
                var M = Gc(), D = k(M), re = k(D, !0), ge = f(re), de = R(ge, !0);
                m(D);
                var ie = f(D), K = k(ie, !0), fe = f(K);
                {
                  var we = (q) => {
                    var X = Us();
                    C(() => X.disabled = r(L) || !!r(rt).containers?.length), V("click", X, () => {
                      p(ot, r(rt), !0), p(Ht, "");
                    }), v(q, X);
                  };
                  N(fe, (q) => {
                    r(rt).managed && o() && q(we);
                  });
                }
                m(ie);
                var $ = f(ie);
                Xe(
                  $,
                  21,
                  () => r(rt).subnets ?? [],
                  Tt,
                  (q, X) => {
                    var P = Uc(), J = k(P, !0), Ke = f(J);
                    {
                      var _t = (pt) => {
                        var Me = Yc(), be = R(Me);
                        C(() => x(be, `(Gateway ${r(X).gateway ?? ""})`)), v(pt, Me);
                      };
                      N(Ke, (pt) => {
                        r(X).gateway && pt(_t);
                      });
                    }
                    m(P), C(() => x(J, r(X).subnet)), v(q, P);
                  },
                  (q) => {
                    tn();
                    var X = en("–");
                    v(q, X);
                  }
                ), m($);
                var B = f($);
                Xe(
                  B,
                  21,
                  () => r(rt).containers ?? [],
                  Tt,
                  (q, X) => {
                    var P = Ci(), J = R(P, !0);
                    C(() => x(J, r(X).name)), v(q, P);
                  },
                  (q) => {
                    var X = Hc();
                    v(q, X);
                  }
                ), m(B), m(M), C(() => {
                  x(re, r(rt).name), x(de, r(rt).id), x(K, r(rt).driver);
                }), v(Ue, M);
              }), m(he), m(se), m(tt), v(Pe, tt);
            };
            N($t, (Pe) => {
              r(xt).length === 0 ? Pe($e) : Pe(Fe, -1);
            });
          }
          m(xe), v(pe, xe);
        }, pr = (pe) => {
          var xe = Ni(), et = k(xe);
          {
            var kt = ($e) => {
              var Fe = Kc();
              v($e, Fe);
            }, $t = ($e) => {
              var Fe = Zc(), Pe = k(Fe), tt = f(k(Pe));
              Xe(tt, 21, () => r(Ft), (se) => se.name, (se, he) => {
                var Ue = Wc(), rt = k(Ue), M = R(rt, !0), D = f(rt), re = R(D, !0), ge = f(D), de = R(ge, !0), ie = f(ge), K = R(ie, !0), fe = f(ie), we = R(fe, !0);
                m(Ue), C(
                  ($, B) => {
                    x(M, r(he).name), x(re, r(he).driver), x(de, r(he).mountpoint), x(K, $), x(we, B);
                  },
                  [
                    () => r(he).sizeBytes == null ? "nicht ermittelt" : Or(r(he).sizeBytes),
                    () => Ya(r(he).created)
                  ]
                ), v(se, Ue);
              }), m(tt), m(Pe), m(Fe), v($e, Fe);
            };
            N(et, ($e) => {
              r(Ft).length === 0 ? $e(kt) : $e($t, -1);
            });
          }
          m(xe), v(pe, xe);
        };
        N(yt, (pe) => {
          r(Kt) === "loading" ? pe(Pt) : r(Kt) === "error" ? pe(Zt, 1) : r(At) === "containers" || r(At) === "backups" ? pe(Vt, 2) : r(At) === "images" ? pe(sr, 3) : r(At) === "networks" ? pe(or, 4) : r(At) === "volumes" && pe(pr, 5);
        });
      }
      m(Ye), C(
        (pe) => {
          g = lr(U, 1, "tab", null, g, { active: r(At) === "containers" }), U.disabled = r(L), Ee = lr(ut, 1, "tab", null, Ee, { active: r(At) !== "containers" }), Q(ut, "aria-expanded", r(wr)), x(Ot, `${pe ?? ""} ▾`), wt.disabled = r(vr) || r(L), x(Se, r(vr) ? "Lädt …" : "Neu laden"), Q(Ye, "aria-busy", r(vr));
        },
        [
          () => r(At) === "containers" ? "Weitere" : Xn.find((pe) => pe.id === r(At))?.label
        ]
      ), V("click", U, () => Ar("containers")), V("click", ut, () => p(wr, !r(wr))), V("click", wt, () => {
        p(zt, void 0), p(Ze, p(qe, ""), !0), Sr(Cr);
      }), v(_, E);
    };
    N(ra, (_) => {
      b() === "settings" ? _(vi) : r(Gr) ? _(_i, 1) : _(na, -1);
    });
  }
  return v(e, ta), Qi(Fa);
}
Go(["click", "change", "input"]);
customElements.define("nexos-plugin-docker", Xo(
  Xc,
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
  Su
));
