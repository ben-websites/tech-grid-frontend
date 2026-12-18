import { CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function ToastContainer() {
  const { toasts } = useStore()
  if (!toasts.length) return null

  return (
    <div className="tg-toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`tg-toast ${t.type}`}>
          {t.type === 'success' && <CheckCircle2 size={17} color="#00ad5f" />}
          {t.type === 'warning' && <AlertTriangle size={17} color="#f59e0b" />}
          {t.type === 'error' && <XCircle size={17} color="#e65540" />}
          {t.type === 'info' && <Info size={17} color="#717fe0" />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  )
}
