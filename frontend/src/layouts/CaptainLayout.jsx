
import { Outlet } from 'react-router-dom'
import CaptainSidebar from "../components/CaptainSidebar";
import CaptainTopbar from "../components/CaptainTopbar";
import './CaptainLayout.css'

function CaptainLayout() {
  return (
    <div className="captain-layout">
      <CaptainSidebar />

      <main className="captain-main">
        <CaptainTopbar />

        <div className="captain-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default CaptainLayout
