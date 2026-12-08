'use client'

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableRow, TableSortLabel } from "@mui/material"
import ScreenLayout from "./screenLayout"
import { formatTime, LEADERBOARD_SIZE, LeaderboardEntry } from "@/lib/leaderboard"
import { api } from "@/lib/api"

type SortKey = "name" | "wave" | "timeSeconds"
type SortDirection = "asc" | "desc"

const COLUMNS: { key: SortKey, label: string, width?: string }[] = [
    { key: "name", label: "Name" },
    { key: "wave", label: "Wave", width: "19%" },
    { key: "timeSeconds", label: "Time", width: "24%" },
]

function compareEntries(a: LeaderboardEntry, b: LeaderboardEntry, key: SortKey) {
    if (key === "name") return a.name.localeCompare(b.name)
    return a[key] - b[key]
}

export default function LeaderBoard() {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([])
    const [sortKey, setSortKey] = useState<SortKey>("wave")
    const [direction, setDirection] = useState<SortDirection>("desc")

    useEffect(() => {
        api<LeaderboardEntry[]>("leaderboard", { method: "GET" })
            .then(setEntries)
            .catch(err => console.error("Failed to load leaderboard", err))
    }, [])

    const handleSort = (key: SortKey) => {
        if (key === sortKey) {
            setDirection(direction === "asc" ? "desc" : "asc")
        } else {
            setSortKey(key)
            setDirection(key === "wave" ? "desc" : "asc")
        }
    }

    // the server already returns at most LEADERBOARD_SIZE rows; sorting here only reorders them
    const sorted = [...entries].sort((a, b) => compareEntries(a, b, sortKey) * (direction === "asc" ? 1 : -1))
    const emptyRows = LEADERBOARD_SIZE - sorted.length

    return (
        <ScreenLayout title="Leaderboard" width={920} disablePadding>
            <Table
                sx={{
                    tableLayout: "fixed",
                    "& .MuiTableCell-root": { borderColor: "divider", fontSize: 18, px: 3.5 },
                    "& .MuiTableBody-root .MuiTableRow-root": { height: 10 },
                    "& .MuiTableBody-root .MuiTableRow-root:last-of-type .MuiTableCell-root": { borderBottom: 0 },
                }}>
                <TableHead>
                    <TableRow sx={{ height: 64, backgroundColor: "#252c37" }}>
                        {COLUMNS.map(column => (
                            <TableCell key={column.key} width={column.width} sortDirection={sortKey === column.key ? direction : false}>
                                <TableSortLabel
                                    active={sortKey === column.key}
                                    direction={sortKey === column.key ? direction : "asc"}
                                    onClick={() => handleSort(column.key)}
                                    sx={{
                                        color: "text.secondary",
                                        textDecoration: "underline",
                                        textUnderlineOffset: 4,
                                        "&.Mui-active": { color: "text.primary" },
                                    }}>
                                    {column.label}
                                </TableSortLabel>
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {sorted.map(entry => (
                        <TableRow key={entry.id}>
                            <TableCell>{entry.name}</TableCell>
                            <TableCell>{entry.wave}</TableCell>
                            <TableCell>{formatTime(entry.timeSeconds)}</TableCell>
                        </TableRow>
                    ))}
                    {Array.from({ length: emptyRows }, (_, i) => (
                        <TableRow key={`empty-${i}`}>
                            <TableCell colSpan={COLUMNS.length} />
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </ScreenLayout>
    )
}
