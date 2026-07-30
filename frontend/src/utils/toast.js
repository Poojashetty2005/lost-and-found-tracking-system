import Swal from 'sweetalert2';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3200,
  timerProgressBar: true,
});

export const toast = {
  success: (title) => Toast.fire({ icon: 'success', title }),
  error: (title) => Toast.fire({ icon: 'error', title }),
  info: (title) => Toast.fire({ icon: 'info', title }),
  warn: (title) => Toast.fire({ icon: 'warning', title }),
};

export const confirmDialog = async ({
  title = 'Are you sure?',
  text = '',
  confirmText = 'Yes, continue',
  danger = false,
}) => {
  const result = await Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: 'Cancel',
    confirmButtonColor: danger ? '#ff6b4a' : '#5b4fe9',
    cancelButtonColor: '#6e6b85',
    reverseButtons: true,
  });
  return result.isConfirmed;
};
