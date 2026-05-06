import React, { useState } from "react"
import "../styles/global.css"
import "../styles/index.css"

const PRODUCTS = [
  {
    id: "sourdough",
    name: "Original Sourdough Loaf",
    description: "Hand-crafted, long-fermented sourdough with a crackly crust and pillowy crumb.",
    price: 10,
    img: "/sourdough.png",
  },
  {
    id: "cookies5",
    name: "Bag of 5 Cookies",
    description: "Five freshly baked cookies — chewy centers, golden edges, made to order.",
    price: 10,
    img: "/cookie.png",
  },
  {
    id: "cookies20",
    name: "Box of 20 Cookies",
    description: "A full box of our signature cookies. Perfect for sharing… or not.",
    price: 20,
    img: "/boxcookies.png",
  },
]

const DELIVERY_FEE = 5
const FREE_SHIPPING_THRESHOLD = 50

export default function IndexPage() {
  const [quantities, setQuantities] = useState({ sourdough: 0, cookies5: 0, cookies20: 0 })
  const [step, setStep] = useState("shop") // shop | checkout | confirm
  const [form, setForm] = useState({ name: "", address: "", phone: "", email: "" })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const subtotal = PRODUCTS.reduce((sum, p) => sum + p.price * quantities[p.id], 0)
  const itemCount = Object.values(quantities).reduce((a, b) => a + b, 0)
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD
  const delivery = itemCount > 0 ? (freeShipping ? 0 : DELIVERY_FEE) : 0
  const total = subtotal + delivery

  const change = (id, delta) => {
    setQuantities(q => ({ ...q, [id]: Math.max(0, q[id] + delta) }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = "Required"
    if (!form.address.trim()) e.address = "Required"
    if (!form.phone.trim()) e.phone = "Required"
    if (!form.email.trim() || !form.email.includes("@")) e.email = "Valid email required"
    return e
  }

  const handleCheckout = () => {
    if (itemCount === 0) return
    setStep("checkout")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleSubmitOrder = async () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setErrors({})
    setSubmitting(true)

    // Build order summary text for SMS
    const orderLines = PRODUCTS
      .filter(p => quantities[p.id] > 0)
      .map(p => `${quantities[p.id]}x ${p.name} ($${p.price * quantities[p.id]})`)
      .join(", ")

    const orderText = `🧁 NEW ORDER - Abby's Baked Goods!\nName: ${form.name}\nPhone: ${form.phone}\nEmail: ${form.email}\nAddress: ${form.address}\nOrder: ${orderLines}\nSubtotal: $${subtotal} | Delivery: $${delivery} | TOTAL: $${total}`

    const smsBody = encodeURIComponent(orderText)

    // Open SMS to your number
    const smsLink = `sms:7274807571?body=${smsBody}`

    // Open CashApp payment
    const cashAppLink = `https://cash.app/$abbylynnn/${total}`

    // Email notification link
    const emailSubject = encodeURIComponent(`New Order from ${form.name} - $${total}`)
    const emailBody = encodeURIComponent(orderText)
    const emailLink = `mailto:bakedgoodsbyabby@gmail.com?subject=${emailSubject}&body=${emailBody}`

    // Simulate a brief delay then open all
    await new Promise(r => setTimeout(r, 600))

    // Open SMS notification
    window.open(smsLink, "_self")

    // Open email notification
    setTimeout(() => {
      window.open(emailLink, "_blank")
    }, 400)

    // Small delay then open CashApp
    setTimeout(() => {
      window.open(cashAppLink, "_blank")
    }, 800)

    setSubmitting(false)
    setSubmitted(true)
    setStep("confirm")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleInput = (field, val) => {
    setForm(f => ({ ...f, [field]: val }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: undefined }))
  }

  return (
    <div className="page">
      {/* ── HEADER ── */}
      <header className="header">
        <div className="header-inner">
          <div className="logo-wrap">
            <img src="/logo.png" alt="Abby's Baked Goods logo" className="logo" />
          </div>
          <div className="header-text">
            <h1 className="site-title">Abby's Baked Goods</h1>
            <p className="site-tagline">Homemade with love · Belleair, FL</p>
          </div>
        </div>
        <div className="shipping-banner">
          Orders over $50 receive <strong>free delivery!</strong>
        </div>
      </header>

      <main className="main">
        {/* ── SHOP STEP ── */}
        {step === "shop" && (
          <>
            <section className="section-intro">
              <p>Everything is made to order. </p>
              <p>Add what you'd like below.</p>
            </section>

            <section className="products">
              {PRODUCTS.map(p => (
                <div key={p.id} className="product-card">
                  <div className="product-emoji">
                    {p.img
                      ? <img src={p.img} alt={p.name} className="product-img" />
                      : p.emoji}
                  </div>
                  <div className="product-info">
                    <h3 className="product-name">{p.name}</h3>
                    <p className="product-desc">{p.description}</p>
                    <p className="product-price">${p.price}.00</p>
                  </div>
                  <div className="qty-control">
                    <button className="qty-btn" onClick={() => change(p.id, -1)} aria-label="decrease">−</button>
                    <span className="qty-num">{quantities[p.id]}</span>
                    <button className="qty-btn" onClick={() => change(p.id, +1)} aria-label="increase">+</button>
                  </div>
                </div>
              ))}
            </section>

            {/* Order summary */}
            {itemCount > 0 && (
              <aside className="order-summary">
                <h3>Your Order</h3>
                <div className="summary-lines">
                  {PRODUCTS.filter(p => quantities[p.id] > 0).map(p => (
                    <div key={p.id} className="summary-line">
                      <span>{quantities[p.id]}× {p.name}</span>
                      <span>${p.price * quantities[p.id]}</span>
                    </div>
                  ))}
                  <div className="summary-line summary-delivery">
                    <span>Delivery {freeShipping && <span className="free-tag">FREE!</span>}</span>
                    <span>{freeShipping ? "$0" : `$${DELIVERY_FEE}`}</span>
                  </div>
                  <div className="summary-line summary-total">
                    <span>Total</span>
                    <span>${total}</span>
                  </div>
                </div>
                {!freeShipping && subtotal > 0 && (
                  <p className="upsell">Add ${FREE_SHIPPING_THRESHOLD - subtotal} more for free delivery!</p>
                )}
                <button className="btn-primary" onClick={handleCheckout}>
                  Checkout →
                </button>
              </aside>
            )}
          </>
        )}

        {/* ── CHECKOUT STEP ── */}
        {step === "checkout" && (
          <section className="checkout-section">
            <button className="back-btn" onClick={() => setStep("shop")}>← Back to shop</button>
            <h2>Almost there!</h2>
            <p className="checkout-sub">Fill in your details, then you'll be directed to pay via CashApp.</p>

            <div className="order-recap">
              {PRODUCTS.filter(p => quantities[p.id] > 0).map(p => (
                <div key={p.id} className="recap-line">
                  <span>{quantities[p.id]}× {p.name}</span>
                  <span>${p.price * quantities[p.id]}</span>
                </div>
              ))}
              <div className="recap-line recap-delivery">
                <span>Delivery</span>
                <span>{freeShipping ? "FREE" : `$${DELIVERY_FEE}`}</span>
              </div>
              <div className="recap-line recap-total">
                <span>Total Due</span>
                <span>${total}</span>
              </div>
            </div>

            <div className="form">
              <label className="field">
                <span>Full Name *</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => handleInput("name", e.target.value)}
                  placeholder="Jane Smith"
                  className={errors.name ? "input-err" : ""}
                />
                {errors.name && <span className="err-msg">{errors.name}</span>}
              </label>

              <label className="field">
                <span>Delivery Address *</span>
                <input
                  type="text"
                  value={form.address}
                  onChange={e => handleInput("address", e.target.value)}
                  placeholder="123 Main St, Clearwater, FL 33755"
                  className={errors.address ? "input-err" : ""}
                />
                {errors.address && <span className="err-msg">{errors.address}</span>}
              </label>

              <label className="field">
                <span>Phone Number *</span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => handleInput("phone", e.target.value)}
                  placeholder="(727) 555-0123"
                  className={errors.phone ? "input-err" : ""}
                />
                {errors.phone && <span className="err-msg">{errors.phone}</span>}
              </label>

              <label className="field">
                <span>Email Address *</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => handleInput("email", e.target.value)}
                  placeholder="jane@email.com"
                  className={errors.email ? "input-err" : ""}
                />
                {errors.email && <span className="err-msg">{errors.email}</span>}
              </label>
            </div>

            <div className="cashapp-notice">
              <div className="cashapp-icon">💸</div>
              <div>
                <p><strong>Payment via CashApp</strong></p>
                <p>After submitting, you'll be directed to send <strong>${total}</strong> to <strong>$abbylynnn</strong> on CashApp.</p>
              </div>
            </div>

            <button
              className="btn-primary btn-submit"
              onClick={handleSubmitOrder}
              disabled={submitting}
            >
              {submitting ? "Processing…" : `Submit Order & Pay $${total}`}
            </button>
          </section>
        )}

        {/* ── CONFIRM STEP ── */}
        {step === "confirm" && (
          <section className="confirm-section">
            <div className="confirm-logo">
              <img src="/logo.png" alt="Abby's Goods" className="confirm-img" />
            </div>
            <h2>Order Received! 🎉</h2>
            <p>Thank you, <strong>{form.name}</strong>! Your order has been sent to Abby.</p>
            <p className="confirm-sub">
              Please complete payment of <strong>${total}</strong> to <strong>$abbylynnn</strong> on CashApp to confirm your order.
            </p>
            <a
              href={`https://cash.app/$abbylynnn/${total}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Open CashApp to Pay $abbylynnn
            </a>
            <button
              className="btn-secondary"
              onClick={() => {
                setQuantities({ sourdough: 0, cookies5: 0, cookies20: 0 })
                setForm({ name: "", address: "", phone: "", email: "" })
                setSubmitted(false)
                setStep("shop")
              }}
            >
              Place Another Order
            </button>
          </section>
        )}
      </main>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <img src="/logo.png" alt="" className="footer-logo" />
        <p>Abby's Baked Goods · Belleair, FL</p>
        <p>Questions? Email us at <a href="mailto:bakedgoodsbyabby@gmail.com">bakedgoodsbyabby@gmail.com</a></p>
      </footer>
    </div>
  )
}

export function Head() {
  return (
    <>
      <title>Abby's Baked Goods — Home Bakery</title>
      <meta name="description" content="Fresh sourdough and cookies made to order in Clearwater, FL. Order online and pay via CashApp." />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="icon" href="/logo.png" />
    </>
  )
}
