<script setup lang="ts">
import { computed } from 'vue'
import {
  File,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Folder,
  PenTool,
} from '@lucide/vue'
import { cn } from '@/lib/utils'
import type { Entry, FileType } from './data'

/** The icon is decoration: the Type column says the same in words */
const props = defineProps<{ entry: Entry; class?: string }>()

const icons: Record<FileType, { icon: typeof File; color: string }> = {
  pdf: { icon: FileText, color: 'text-destructive' },
  image: { icon: FileImage, color: 'text-tag' },
  doc: { icon: FileText, color: 'text-info' },
  sheet: {
    icon: FileSpreadsheet,
    color: 'text-success',
  },
  video: { icon: FileVideo, color: 'text-warning' },
  archive: { icon: FileArchive, color: 'text-muted-foreground' },
  design: { icon: PenTool, color: 'text-destructive' },
  text: { icon: File, color: 'text-muted-foreground' },
}

const look = computed(() =>
  props.entry.kind === 'folder'
    ? { icon: Folder, color: 'text-info' }
    : icons[props.entry.type],
)
</script>

<template>
  <component
    :is="look.icon"
    aria-hidden="true"
    :class="
      cn(
        'size-4 shrink-0',
        look.color,
        entry.kind === 'folder' && 'fill-current/15',
        props.class,
      )
    "
  />
</template>
