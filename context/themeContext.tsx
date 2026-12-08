'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import { ThemeProvider, CssBaseline, createTheme } from '@mui/material'
import { Inter } from 'next/font/google';


// create a type for your props
type ThemeContextProps = {
    darkMode: boolean,
    setDarkMode: (value: boolean) => void
}

const inter = Inter({
    weight: ['300', '400', '500', '600', '700'],
    subsets: ['latin'],
    display: 'swap',
});


// blurs the board behind dialogs and drawers
const blurredBackdrop = {
    '& .MuiBackdrop-root:not(.MuiBackdrop-invisible)': {
        backdropFilter: 'blur(4px)',
        backgroundColor: 'rgba(10, 12, 16, 0.5)',
    },
}

// create a context variable
const ThemeContext = createContext<ThemeContextProps | undefined>(undefined)

// create a context provider
export function ThemeContextProvider(props: { children: ReactNode }) {
    const [darkMode, setDarkMode] = useState<boolean>(true)

    const theme = createTheme({
        typography: {
            fontFamily: inter.style.fontFamily,
            button: {
                textTransform: 'none',
                fontSize: '1.125rem',
                fontWeight: 400,
            },
        },
        shape: {
            borderRadius: 6,
        },
        palette: {
            mode: darkMode ? "dark" : "light",
            primary: {
                light: '#6aaba5',
                main: '#52938d',
                dark: '#3d746f',
                contrastText: '#eef2f3',
            },
            secondary: {
                light: '#ff7961',
                main: '#f44336',
                dark: '#ba000d',
                contrastText: '#000',
            },
            // error = damage / incoming attacks, success = blocked
            error: {
                main: '#d9775a',
            },
            success: {
                main: '#6fa86a',
            },
            background: darkMode
                ? { default: '#13161c', paper: '#1b212a' }
                : { default: '#f3f5f7', paper: '#ffffff' },
            text: darkMode
                ? { primary: '#e6e8eb', secondary: '#9aa3ad' }
                : { primary: '#1b212a', secondary: '#5b6470' },
            divider: darkMode ? '#2a313b' : '#dde1e6',
        },
        components: {
            MuiButton: {
                defaultProps: {
                    disableElevation: true,
                },
                styleOverrides: {
                    root: {
                        minHeight: 64,
                    },
                    sizeSmall: {
                        minHeight: 0,
                        height: 36,
                        fontSize: 16,
                    },
                    outlined: {
                        borderColor: darkMode ? '#8b939e' : '#9aa3ad',
                        color: darkMode ? '#e6e8eb' : '#1b212a',
                        '&:hover': {
                            borderColor: darkMode ? '#c4cad1' : '#5b6470',
                            backgroundColor: darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
                        },
                    },
                },
            },
            MuiPaper: {
                styleOverrides: {
                    root: {
                        backgroundImage: 'none',
                    },
                },
            },
            MuiDialog: {
                styleOverrides: {
                    root: blurredBackdrop,
                },
            },
            MuiDrawer: {
                styleOverrides: {
                    root: blurredBackdrop,
                },
            },
        },
    });

    return (
        <ThemeContext.Provider value={{ darkMode, setDarkMode }}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {props.children}
            </ThemeProvider>
        </ThemeContext.Provider>
    )
}

// create a function to use the context
export function useThemeContext() {
    const context = useContext(ThemeContext)
    if (!context) {
        throw new Error('useThemeContext must be used within a ThemeContextProvider')
    }
    return context
}
