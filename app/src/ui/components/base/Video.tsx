import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { useVideoPlayer, VideoView } from 'expo-video'
import Icon from '@/ui/components/base/Icon'
import { radius, makeStyles } from '@/ui/theme'
import { useT } from '@/ui/i18n'
import type { VideoProps as Props } from '@/ui/components/types'

function Player({ src }: Pick<Props, 'src'>) {
  const player = useVideoPlayer(src, p => p.play())
  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="contain" nativeControls />
}

export default function Video({ src, fill = false, active = true }: Props) {
  const st = useSt()
  const t = useT()
  const [playing, setPlaying] = useState(false)
  return (
    <View style={[st.video, fill ? st['video--fill'] : st['video--wide']]}>
      {playing && active ? (
        <Player src={src} />
      ) : (
        <Pressable
          style={st.video__poster}
          onPress={() => setPlaying(true)}
          accessibilityRole="button"
          accessibilityLabel={t('video.play')}
        >
          <Icon name="play-circle-outline" size="xxl" tone="default" />
        </Pressable>
      )}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    video: { overflow: 'hidden', backgroundColor: colors.surface2 },
    'video--fill': { ...StyleSheet.absoluteFill },
    'video--wide': { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.md },
    video__poster: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  }),
)
