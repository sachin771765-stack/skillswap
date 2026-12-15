'use client'

import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { resetDemoData } from '@/lib/skillswap/store'

export function ResetDemoButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {compact ? (
        <Button variant="outline" size="icon" aria-label="Reset demo data" onClick={() => setOpen(true)}>
          <RotateCcw className="size-4" aria-hidden />
        </Button>
      ) : (
        <Button variant="outline" size="sm" className="bg-card" onClick={() => setOpen(true)}>
          <RotateCcw aria-hidden />
          Reset demo data
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset demo data?</DialogTitle>
            <DialogDescription>
              This restores all members, offers, bookings, ratings and wallets to the original sample.
              Everything you created will be removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Keep my data</Button>} />
            <Button
              variant="destructive"
              onClick={() => {
                resetDemoData()
                setOpen(false)
              }}
            >
              Reset everything
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
