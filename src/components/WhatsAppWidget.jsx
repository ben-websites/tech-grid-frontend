import { MessageCircle } from 'lucide-react'

export default function WhatsAppWidget() {
  const msg = encodeURIComponent(
    'Assalam-o-Alaikum TechGrid! I would like help with a product or order in Pakistan.'
  )

  return (
    <a
      href={`https://wa.me/923008429100?text=${msg}`}
      target="_blank"
      rel="noreferrer"
      className="tg-whatsapp-fab"
      aria-label="Chat on WhatsApp"
      title="Quick Order & Support on WhatsApp"
    >
      <MessageCircle size={22} />
      <span className="tg-whatsapp-label">WhatsApp</span>
    </a>
  )
}
