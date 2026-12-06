'use client'

import Link from "next/link"
import { Button } from "@mui/material"
import ScreenLayout from "./screenLayout"


export default function HomeScreen() {
    return (
        <ScreenLayout title="Home" showBack={false}>
            <Button variant="contained" component={Link} href="/play">
                Play
            </Button>
            <Button variant="outlined" component={Link} href="/tutorial">
                Tutorial
            </Button>
            <Button variant="outlined" component={Link} href="/leaderboard">
                Leaderboard
            </Button>
        </ScreenLayout>
    )
}
