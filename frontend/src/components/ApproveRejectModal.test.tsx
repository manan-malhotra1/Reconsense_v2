/**
 * Tests for ApproveRejectModal: approve/reject labels, comment only for reject, onConfirm/onClose.
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ApproveRejectModal from './ApproveRejectModal'

describe('ApproveRejectModal', () => {
  it('shows Approve resolution when mode is approve', () => {
    render(
      <ApproveRejectModal mode="approve" onClose={vi.fn()} onConfirm={vi.fn()} />
    )
    expect(screen.getByRole('heading', { name: /approve resolution/i })).toBeInTheDocument()
  })

  it('shows Reject resolution when mode is reject', () => {
    render(
      <ApproveRejectModal mode="reject" onClose={vi.fn()} onConfirm={vi.fn()} />
    )
    expect(screen.getByRole('heading', { name: /reject resolution/i })).toBeInTheDocument()
  })

  it('calls onClose when Cancel is clicked', () => {
    const onClose = vi.fn()
    render(
      <ApproveRejectModal mode="approve" onClose={onClose} onConfirm={vi.fn()} />
    )
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onConfirm without comment when Approve is submitted', () => {
    const onConfirm = vi.fn()
    render(
      <ApproveRejectModal mode="approve" onClose={vi.fn()} onConfirm={onConfirm} />
    )
    fireEvent.click(screen.getByRole('button', { name: /approve/i }))
    expect(onConfirm).toHaveBeenCalledWith(undefined)
  })

  it('shows comment textarea when mode is reject', () => {
    render(
      <ApproveRejectModal mode="reject" onClose={vi.fn()} onConfirm={vi.fn()} />
    )
    expect(screen.getByPlaceholderText(/reason for rejection/i)).toBeInTheDocument()
  })
})
