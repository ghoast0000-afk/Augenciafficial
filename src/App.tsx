import { Header } from './Header'
import { Opening } from './Opening'
import { Capabilities, Process, SelectedWork } from './Exhibition'
import { Impact, Insights, Questions, Testimonials } from './Proof'
import { Contact } from './Contact'
import { Details } from './Details'
import { Footer } from './Footer'
import { useMetadata } from './meta'
import { useMotionPreference, useRoute } from './navigation'
import { useSound } from './sound'
import { useChoreography } from './motion'

export default function App({ initialPath = window.location.pathname }: { initialPath?: string }) {
  const { animated, toggleMotion } = useMotionPreference()
  const path = useRoute(initialPath)
  const audio = useSound()
  useMetadata(path)
  useChoreography(path, animated)

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header path={path} audio={audio} />
      <main key={path} tabIndex={-1} id="main">
        {path === '/' ? (
          <>
            <Opening audio={audio} animated={animated} />
            <Capabilities animated={animated} />
            <SelectedWork animated={animated} />
            <Process animated={animated} />
            <Impact animated={animated} />
            <Testimonials animated={animated} />
            <Insights />
            <Questions />
            <Contact animated={animated} />
          </>
        ) : (
          <Details path={path} animated={animated} />
        )}
      </main>
      <Footer home={path === '/'} audio={audio} animated={animated} toggleMotion={toggleMotion} />
      <div aria-hidden className="cursor" />
    </>
  )
}
