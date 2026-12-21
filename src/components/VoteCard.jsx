

import { useState } from 'react'
import { supabase } from '../supabaseClient'

const VoteCard = ({ battle }) => {
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [remaining, setRemaining] = useState(null)

    const [votesA, setVotesA] = useState(battle.votes_a)
    const [votesB, setVotesB] = useState(battle.votes_b)

    const handleVote = async (choice) => {
        if (loading) return

        setLoading(true)
        setMessage('')

        try {
            // Check guest session
            let { data: { session } } = await supabase.auth.getSession()

            if (!session) {
                const { data, error } =
                    await supabase.auth.signInAnonymously()

                if (error) throw error
                session = data.session
            }

            // Cast vote
            const { data, error } = await supabase.rpc('cast_vote', {
                p_battle_id: battle.id,
                p_choice: choice
            })

            if (error) throw error

            // Update only the selected vote count
            if (choice === 'A') {
                setVotesA(prev => prev + 1)
            } else {
                setVotesB(prev => prev + 1)
            }

            setRemaining(data.votes_remaining)

            setMessage(
                `Vote successful! ${data.votes_remaining} votes remaining.`
            )

        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <div className="relative grid grid-cols-2 gap-3">

                {/* Photo A */}
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
                    <img
                        src={battle.photo_a}
                        alt="Photo A"
                        draggable={false}
                        onContextMenu={(e) => e.preventDefault()}
                        onTouchStart={(e) => e.currentTarget.style.webkitTouchCallout = 'none'}
                        className="h-44 w-full object-cover select-none sm:h-72"
                    />

                    <div className="p-3 text-center sm:p-5">
                        <h3 className="font-bold">OPTION A</h3>

                        <p className="mt-2 text-sm text-slate-400">
                            {votesA} Votes
                        </p>

                        <button
                            disabled={loading}
                            onClick={() => handleVote('A')}
                            className="mt-4 w-full rounded-xl bg-purple-600 py-3 text-sm font-bold disabled:opacity-50"
                        >
                            {loading ? 'Please wait...' : 'VOTE A'}
                        </button>
                    </div>
                </div>

                {/* VS */}
                <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border-4 border-slate-950 bg-purple-600 text-xs font-black">
                        VS
                    </div>
                </div>

                {/* Photo B */}
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
                    <img
                        src={battle.photo_b}
                        alt="Photo A"
                        draggable={false}
                        onContextMenu={(e) => e.preventDefault()}
                        onTouchStart={(e) => e.currentTarget.style.webkitTouchCallout = 'none'}
                        className="h-44 w-full object-cover select-none sm:h-72"
                    />

                    <div className="p-3 text-center sm:p-5">
                        <h3 className="font-bold">OPTION B</h3>

                        <p className="mt-2 text-sm text-slate-400">
                            {votesB} Votes
                        </p>

                        <button
                            disabled={loading}
                            onClick={() => handleVote('B')}
                            className="mt-4 w-full rounded-xl bg-blue-600 py-3 text-sm font-bold disabled:opacity-50"
                        >
                            {loading ? 'Please wait...' : 'VOTE B'}
                        </button>
                    </div>
                </div>

            </div>

            {/* Vote Message */}
            {message && (
                <p className="mt-5 text-center text-sm text-purple-400">
                    {message}
                </p>
            )}

            {/* Remaining Votes */}
            {remaining !== null && (
                <p className="mt-2 text-center text-xs text-slate-400">
                    Remaining votes: {remaining}/10
                </p>
            )}
        </div>
    )
}

export default VoteCard
