import React, { useState, useRef, useEffect } from 'react'
import TraderLoader from '../../TraderLoader/TraderLoader'
import './WorkHour.css'
import Timer from '../Timer/Timer'
import WorkHoursDashboard from '../WorkHoursDashboard/WorkHoursDashboard'

const WorkHour = () => {
    const [loading, setLoading] = useState('true')
    if(!loading) return <TraderLoader />

  return (
    <>
        <div className="main-container-time-tracker">
            <Timer />
            <WorkHoursDashboard />
        </div>
    </>
  )
}

export default WorkHour