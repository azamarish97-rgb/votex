

import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import VoteCard from '../components/VoteCard'
import { Link } from 'react-router-dom'

const Home = () => {
    const [battle, setBattle] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const getBattle = async () => {
            const { data, error } = await supabase
                .from('battles')
                .select('*')
                .eq('is_active', true)
                .order('created_at', { ascending: false })
                .limit(1)
                .maybeSingle()

            if (error) {
                console.log(error.message)
            } else {
                setBattle(data)
            }

            setLoading(false)
        }

        getBattle()
    }, [])

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            <nav className="flex items-center justify-between border-b border-white/10 px-6 py-5">
                <h1 className="text-2xl font-black">
                    VOTE<span className="text-purple-500">X</span>
                </h1>

                <Link
                    to="/admin"
                    className="rounded-full bg-purple-600 px-5 py-2 text-sm"
                >
                    Admin
                </Link>
            </nav>

            <section className="px-5 py-12 text-center">
                <h2 className="text-4xl font-black sm:text-5xl">
                    WHO WINS?
                </h2>
                <p className="mt-3 text-slate-400">
                    Choose your favourite. Make your vote count.
                </p>
            </section>

            <main className="mx-auto max-w-5xl px-4 pb-16">
                {loading ? (
                    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5">
                        <img
                            src="/logo.png"
                            alt="VOTEX Logo"
                            className="h-20 w-20 animate-pulse object-contain"
                        />

                        <h2 className="text-2xl font-black tracking-widest">
                            VOTE<span className="text-purple-500">X</span>
                        </h2>

                        <div className="h-1.5 w-36 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full w-1/2 animate-[loading_1.2s_ease-in-out_infinite] rounded-full bg-purple-500" />
                        </div>

                        <p className="text-sm text-gray-400">
                            Loading your battle...
                        </p>
                    </div>
                ) : battle ? (
                    <VoteCard battle={battle} />
                ) : (
                    <p className="text-center text-slate-400">
                        No active battles right now.
                    </p>
                )}
            </main>
        </div>
    )
}

export default Home
