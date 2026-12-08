import { computed, nextTick, ref } from 'vue'
import { useWorkspaceState } from '~/composables/useWorkspaceState'

import type { AccountShared, AccountCredential, ResetCreditAttempt } from './types'
import type { useAccountQuota } from './useAccountQuota'

// Codex reset-credit and Claude limit-reset consumption from the Quota tab, with an idempotency key kept per credential.
export function useResetCredit(ctx: AccountShared & ReturnType<typeof useAccountQuota>) {
  const { t, fetchAPI, supports, toast, message, detailsTarget, accountQuotaDetail, accountQuotaLoading, collectAccountQuota, refreshAccountQuota } = ctx
  const resetCreditOpen = ref(false)
  const resetCreditTarget = ref<AccountCredential | null>(null)
  const resetCreditAttempts = useWorkspaceState<Record<string, ResetCreditAttempt>>('admin:upstream-accounts:resetCreditAttempts', () => ({}))
  const resetCreditAttempt = computed(() => resetCreditAttempts.value[resetCreditTarget.value?.id as string] || null)
  const resetCreditSubmitting = useWorkspaceState('admin:upstream-accounts:resetCreditSubmitting', () => (false))
  const resetCreditError = ref('')
  const resetCreditNotice = ref('')
  const resetCreditNoticeColor = ref('success')
  const resetCreditNoticeCredential = ref('')
  const resetCreditProvider = computed(() => String(accountQuotaDetail.value?.credential?.provider || detailsTarget.value?.provider || '').toLowerCase())
  const resetCreditSupported = computed(() => (resetCreditProvider.value === 'codex' && supports('codex_reset_credit_consume', false)) ||
    (resetCreditProvider.value === 'claude' && supports('claude_reset_credit_consume', false)))
  // Claude-specific labels; Codex keeps its original copy.
  const resetCreditLabel = (key: string) => resetCreditProvider.value === 'claude' ? `${key}Claude` : key
  const canResetCredit = computed(() => resetCreditSupported.value &&
    Number(accountQuotaDetail.value?.reset_credits?.available_count) > 0)
  const resetCreditDisabledReason = computed(() => {
    if (!resetCreditSupported.value) return ''
    const detail = accountQuotaDetail.value
    if (resetCreditAttempts.value[detailsTarget.value?.id as string]) return t('cred.reset.previousAttempt')
    if (!detail?.reset_credits || detail.reset_credits.available_count == null) return t('cred.reset.notReported')
    if (Number(detail.reset_credits.available_count) <= 0) return t('cred.reset.noneAvailable')
    return ''
  })
  const canConfirmResetCredit = computed(() => !resetCreditSubmitting.value && !accountQuotaLoading.value &&
    !resetCreditAttempts.value[resetCreditTarget.value?.id as string] && resetCreditTarget.value?.id === detailsTarget.value?.id && canResetCredit.value)

  function openResetCredit() {
    if (!canResetCredit.value || !detailsTarget.value?.id || resetCreditSubmitting.value || resetCreditAttempts.value[detailsTarget.value.id]) return
    resetCreditTarget.value = detailsTarget.value
    resetCreditError.value = ''
    resetCreditOpen.value = true
  }
  function handleResetCreditOpen(open: boolean) {
    if (!open && resetCreditSubmitting.value) nextTick(() => { resetCreditOpen.value = true })
  }
  async function redeemResetCredit() {
    if (!canConfirmResetCredit.value) return
    const id = resetCreditTarget.value!.id
    resetCreditSubmitting.value = true
    resetCreditError.value = ''
    resetCreditNotice.value = ''
    try {
      if (!resetCreditAttempt.value) {
        resetCreditAttempts.value = { ...resetCreditAttempts.value, [id]: { credentialId: id, id: crypto.randomUUID() } }
      }
      const result = await fetchAPI<{ outcome?: string }>(`/quota/credentials/${encodeURIComponent(id)}/reset-credits/consume`, {
        method: 'POST', body: { idempotency_key: resetCreditAttempt.value!.id }
      })
      resetCreditAttempts.value = Object.fromEntries(Object.entries(resetCreditAttempts.value).filter(([credentialId]) => credentialId !== id))
      resetCreditOpen.value = false
      resetCreditNoticeCredential.value = id
      resetCreditNoticeColor.value = 'success'
      resetCreditNotice.value = result?.outcome === 'alreadyRedeemed' ? t('cred.resetModal.alreadyRedeemed') : t(resetCreditLabel('cred.resetModal.accepted'))
      toast.add({ title: t('cred.resetModal.completed'), description: resetCreditNotice.value, color: 'success' })
      if (detailsTarget.value?.id === id) accountQuotaDetail.value = null
      await collectAccountQuota()
      if (detailsTarget.value?.id === id) await refreshAccountQuota()
    } catch (error) {
      resetCreditError.value = resetCreditAttempt.value
        ? t(resetCreditLabel('cred.resetModal.mayHaveConsumed'), { error: message(error) })
        : message(error)
    } finally { resetCreditSubmitting.value = false }
  }

  return {
    resetCreditOpen, resetCreditTarget, resetCreditAttempts, resetCreditSubmitting, resetCreditError, resetCreditNotice,
    resetCreditNoticeColor, resetCreditNoticeCredential, resetCreditSupported, canResetCredit, resetCreditDisabledReason,
    canConfirmResetCredit, openResetCredit, handleResetCreditOpen, redeemResetCredit, resetCreditProvider, resetCreditLabel
  }
}
