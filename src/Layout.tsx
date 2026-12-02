import { Outlet } from 'react-router-dom'
import Footer from './Components/Footer'
import Nav from './Components/Nav'

const Layout = () => {
  return (
    <>
        <Nav/>

        <main className="mx-auto flex min-h-screen w-full flex-col items-center caret-transparent">
        <Outlet />
        </main>

        <div className="bg-(--background-color) py-10 mt-5"/>
        <Footer/>
    </>
  )
}

export default Layout