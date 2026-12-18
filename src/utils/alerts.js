import Swal from 'sweetalert2'

const baseTheme = {
  confirmButtonColor: '#717fe0',
  cancelButtonColor: '#222222',
  background: '#ffffff',
  color: '#222222',
  customClass: {
    popup: 'tg-swal-popup',
    title: 'tg-swal-title',
    confirmButton: 'tg-swal-confirm',
    cancelButton: 'tg-swal-cancel',
  },
}

const ToastMixin = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3200,
  timerProgressBar: true,
  customClass: {
    container: 'tg-swal-toast-container',
    popup: 'tg-swal-toast-popup',
    title: 'tg-swal-toast-title',
  },
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer)
    toast.addEventListener('mouseleave', Swal.resumeTimer)
  },
})

export function swalToast(title, icon = 'success') {
  return ToastMixin.fire({ icon, title })
}

export async function swalConfirm({
  title = 'Are you sure?',
  text = '',
  confirmText = 'Yes, Confirm',
  cancelText = 'Cancel',
  icon = 'question',
  danger = false,
}) {
  const result = await Swal.fire({
    ...baseTheme,
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    confirmButtonColor: danger ? '#e65540' : '#717fe0',
    reverseButtons: true,
    focusCancel: danger,
  })
  return Boolean(result.isConfirmed)
}

export function swalSuccess({ title, text = '', html = '', confirmText = 'Continue' }) {
  return Swal.fire({
    ...baseTheme,
    icon: 'success',
    title,
    ...(html ? { html } : { text }),
    confirmButtonText: confirmText,
  })
}

export function swalError({ title = 'Something went wrong', text = '' }) {
  return Swal.fire({
    ...baseTheme,
    icon: 'error',
    title,
    text,
    confirmButtonText: 'OK',
  })
}

export async function swalPromptEmail({ title, text, placeholder = 'you@example.com' }) {
  const result = await Swal.fire({
    ...baseTheme,
    title,
    text,
    input: 'email',
    inputPlaceholder: placeholder,
    showCancelButton: true,
    confirmButtonText: 'Notify Me',
    inputValidator: (val) => {
      if (!val || !val.includes('@')) return 'Please enter a valid email address.'
      return null
    },
  })
  return result.isConfirmed ? result.value : null
}
