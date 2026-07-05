import { useTranslation } from 'react-i18next'
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PuzzleControlsProps {
  isPlaying: boolean
  onPlay: () => void
  onPause: () => void
  onReset: () => void
  onStepForward: () => void
  onStepBack?: () => void
  currentStep?: number
  totalSteps?: number
  speed: number
  onSpeedChange: (speed: number) => void
  className?: string
}

export function PuzzleControls({
  isPlaying,
  onPlay,
  onPause,
  onReset,
  onStepForward,
  onStepBack,
  currentStep,
  totalSteps,
  speed,
  onSpeedChange,
  className,
}: PuzzleControlsProps) {
  const { t } = useTranslation()

  return (
    <div className={cn('flex items-center gap-2 flex-wrap', className)}>
      {/* Playback buttons */}
      <div className="flex items-center gap-1">
        {onStepBack && (
          <button
            onClick={onStepBack}
            className="p-2 rounded-md hover:bg-muted transition-colors"
            title={t('puzzle.stepBack')}
          >
            <SkipBack className="w-4 h-4" />
          </button>
        )}

        <button
          onClick={isPlaying ? onPause : onPlay}
          className="p-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          title={isPlaying ? t('puzzle.pause') : t('puzzle.play')}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>

        <button
          onClick={onStepForward}
          className="p-2 rounded-md hover:bg-muted transition-colors"
          title={t('puzzle.stepForward')}
        >
          <SkipForward className="w-4 h-4" />
        </button>

        <button
          onClick={onReset}
          className="p-2 rounded-md hover:bg-muted transition-colors"
          title={t('puzzle.reset')}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Speed slider */}
      <div className="flex items-center gap-2 ml-2">
        <span className="text-xs text-muted-foreground">{t('puzzle.speed')}</span>
        <input
          type="range"
          min={100}
          max={1500}
          step={50}
          value={1600 - speed}
          onChange={(e) => onSpeedChange(1600 - Number(e.target.value))}
          className="w-20 accent-primary"
        />
      </div>

      {/* Step counter */}
      {totalSteps !== undefined && currentStep !== undefined && (
        <span className="text-xs text-muted-foreground ml-2">
          {currentStep + 1} / {totalSteps}
        </span>
      )}
    </div>
  )
}
