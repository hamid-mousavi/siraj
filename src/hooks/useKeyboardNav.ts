import { useEffect } from 'react'
import { usePresentationStore } from '../store/presentationStore'

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tagName = target.tagName.toLowerCase()
  return (
    tagName === 'input' ||
    tagName === 'textarea' ||
    tagName === 'select' ||
    target.isContentEditable
  )
}

export function useKeyboardNav(disabled = false, onFocusSearch?: () => void): void {
  const nextSlide = usePresentationStore((state) => state.nextSlide)
  const prevSlide = usePresentationStore((state) => state.prevSlide)
  const toggleBlackout = usePresentationStore((state) => state.toggleBlackout)
  const toggleStandby = usePresentationStore((state) => state.toggleStandby)
  const toggleTranslation = usePresentationStore((state) => state.toggleTranslation)
  const toggleQuickStageMedia = usePresentationStore(
    (state) => state.toggleQuickStageMedia,
  )
  const increaseFontScale = usePresentationStore((state) => state.increaseFontScale)
  const decreaseFontScale = usePresentationStore((state) => state.decreaseFontScale)
  const setVersesPerSlide = usePresentationStore((state) => state.setVersesPerSlide)

  useEffect(() => {
    if (disabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return
      if (isEditableElement(event.target)) return
      if (event.key === ' ' && event.target instanceof HTMLElement && event.target.closest('button, [role="button"]')) return
      if (event.ctrlKey || event.metaKey || event.altKey) return

      switch (event.key) {
        case '/':
          if (onFocusSearch) {
            event.preventDefault()
            onFocusSearch()
          }
          break
        case 'ArrowDown':
        case 'ArrowRight':
        case 'PageDown':
        case ' ':
          event.preventDefault()
          nextSlide()
          break
        case 'ArrowUp':
        case 'ArrowLeft':
        case 'PageUp':
          event.preventDefault()
          prevSlide()
          break
        case 'b':
        case 'B':
        case 'ذ':
          event.preventDefault()
          toggleBlackout()
          break
        case 'l':
        case 'L':
        case 'م':
          event.preventDefault()
          toggleStandby()
          break
        case 't':
        case 'T':
        case 'ف':
          event.preventDefault()
          toggleTranslation()
          break
        case 'm':
        case 'M':
        case 'پ':
          event.preventDefault()
          toggleQuickStageMedia()
          break
        case '+':
        case '=':
          event.preventDefault()
          increaseFontScale()
          break
        case '-':
        case '_':
          event.preventDefault()
          decreaseFontScale()
          break
        case '1':
          event.preventDefault()
          setVersesPerSlide(1)
          break
        case '2':
          event.preventDefault()
          setVersesPerSlide(2)
          break
        case '3':
          event.preventDefault()
          setVersesPerSlide(3)
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    disabled,
    onFocusSearch,
    nextSlide,
    prevSlide,
    toggleBlackout,
    toggleStandby,
    toggleTranslation,
    toggleQuickStageMedia,
    increaseFontScale,
    decreaseFontScale,
    setVersesPerSlide,
  ])
}
