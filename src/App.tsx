import { BrowserRouter, Routes, Route } from 'react-router'
import { I18nProvider } from '@/i18n/I18nProvider'
import { Layout } from '@/components/layout/Layout'
import { Home } from '@/pages/Home'
import { Cube2x2Page, Cube3x3Page, MegaminxPage } from '@/pages/PuzzlePages'
import { MethodPage } from '@/pages/MethodPage'

export default function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />

            <Route path="cube-2x2" element={<Cube2x2Page />}>
              <Route path=":method" element={<MethodPage puzzle="cube-2x2" />} />
            </Route>

            <Route path="cube-3x3" element={<Cube3x3Page />}>
              <Route path=":method" element={<MethodPage puzzle="cube-3x3" />} />
            </Route>

            <Route path="megaminx" element={<MegaminxPage />}>
              <Route path=":method" element={<MethodPage puzzle="megaminx" />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </I18nProvider>
  )
}
